package com.hospital.api.config;

import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

import java.io.IOException;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;

@Component
public class IdempotencyFilter extends OncePerRequestFilter {

    private static final String IDEMPOTENCY_HEADER = "X-Idempotency-Key";
    private final Map<String, CachedResponse> cache = new ConcurrentHashMap<>();

    @Override
    protected void doFilterInternal(HttpServletRequest request, HttpServletResponse response, FilterChain filterChain)
            throws ServletException, IOException {

        String idempotencyKey = request.getHeader(IDEMPOTENCY_HEADER);
        if (idempotencyKey == null || !isWriteMethod(request.getMethod())) {
            filterChain.doFilter(request, response);
            return;
        }

        CachedResponse cached = cache.get(idempotencyKey);
        if (cached != null && !cached.isExpired()) {
            response.setStatus(cached.status);
            response.setContentType("application/json");
            response.getWriter().write(cached.body);
            return;
        }

        ContentCachingResponseWrapper wrapper = new ContentCachingResponseWrapper(response);
        filterChain.doFilter(request, wrapper);

        if (wrapper.getStatus() >= 200 && wrapper.getStatus() < 300) {
            cache.put(idempotencyKey, new CachedResponse(wrapper.getStatus(), wrapper.getCachedBody(), System.currentTimeMillis()));
        }

        wrapper.copyBodyToResponse();
    }

    private boolean isWriteMethod(String method) {
        return "POST".equalsIgnoreCase(method) || "PUT".equalsIgnoreCase(method) || "PATCH".equalsIgnoreCase(method);
    }

    @Override
    protected boolean shouldNotFilter(HttpServletRequest request) {
        return request.getHeader(IDEMPOTENCY_HEADER) == null;
    }

    private static class CachedResponse {
        final int status;
        final String body;
        final long createdAt;

        CachedResponse(int status, String body, long createdAt) {
            this.status = status;
            this.body = body;
            this.createdAt = createdAt;
        }

        boolean isExpired() {
            return System.currentTimeMillis() - createdAt > 300_000; // 5 minutes
        }
    }

    private static class ContentCachingResponseWrapper extends jakarta.servlet.http.HttpServletResponseWrapper {
        private final java.io.ByteArrayOutputStream cachedContent = new java.io.ByteArrayOutputStream();
        private jakarta.servlet.ServletOutputStream outputStream;

        ContentCachingResponseWrapper(HttpServletResponse response) {
            super(response);
        }

        @Override
        public jakarta.servlet.ServletOutputStream getOutputStream() throws IOException {
            if (outputStream == null) {
                outputStream = new jakarta.servlet.ServletOutputStream() {
                    @Override
                    public void write(int b) throws IOException {
                        cachedContent.write(b);
                    }

                    @Override
                    public boolean isReady() { return true; }

                    @Override
                    public void setWriteListener(jakarta.servlet.WriteListener listener) {}
                };
            }
            return outputStream;
        }

        @Override
        public java.io.PrintWriter getWriter() throws IOException {
            return new java.io.PrintWriter(getOutputStream(), true);
        }

        String getCachedBody() {
            return cachedContent.toString(java.nio.charset.StandardCharsets.UTF_8);
        }

        void copyBodyToResponse() throws IOException {
            if (cachedContent.size() > 0) {
                getResponse().getOutputStream().write(cachedContent.toByteArray());
                getResponse().getOutputStream().flush();
            }
        }
    }
}
