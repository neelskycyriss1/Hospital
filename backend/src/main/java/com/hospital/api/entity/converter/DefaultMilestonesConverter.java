package com.hospital.api.entity.converter;

import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.ObjectMapper;
import jakarta.persistence.AttributeConverter;
import jakarta.persistence.Converter;

import java.util.Collections;
import java.util.List;
import java.util.Map;

/**
 * Converts List&lt;Map&lt;String, Object&gt;&gt; to JSON string for jsonb column.
 * Avoids Hibernate's JSON mapper ClassCastException when persisting ArrayList.
 */
@Converter
public class DefaultMilestonesConverter implements AttributeConverter<List<Map<String, Object>>, String> {

    private static final ObjectMapper OBJECT_MAPPER = new ObjectMapper();
    private static final TypeReference<List<Map<String, Object>>> TYPE_REF = new TypeReference<>() {};

    @Override
    public String convertToDatabaseColumn(List<Map<String, Object>> attribute) {
        if (attribute == null || attribute.isEmpty()) {
            return null;
        }
        try {
            return OBJECT_MAPPER.writeValueAsString(attribute);
        } catch (JsonProcessingException e) {
            throw new IllegalArgumentException("Cannot serialize defaultMilestones to JSON", e);
        }
    }

    @Override
    @SuppressWarnings("unchecked")
    public List<Map<String, Object>> convertToEntityAttribute(String dbData) {
        if (dbData == null || dbData.isBlank()) {
            return Collections.emptyList();
        }
        try {
            String trimmed = dbData.trim();
            if (trimmed.startsWith("[")) {
                return OBJECT_MAPPER.readValue(dbData, TYPE_REF);
            }
            if (trimmed.startsWith("{")) {
                Map<String, Object> map = OBJECT_MAPPER.readValue(dbData, Map.class);
                Object stages = map.get("stages");
                if (stages instanceof List) {
                    return (List<Map<String, Object>>) stages;
                }
            }
            return Collections.emptyList();
        } catch (JsonProcessingException e) {
            throw new IllegalArgumentException("Cannot deserialize defaultMilestones from JSON", e);
        }
    }
}
