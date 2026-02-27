import { useState, useEffect, useCallback } from 'react';
import { format } from 'date-fns';
import {
  PencilIcon,
  TrashIcon,
  DocumentTextIcon,
  XMarkIcon,
} from '@heroicons/react/24/outline';
import { patientMedicalRecordService } from '../../../services/patientMedicalRecordService';
import { PatientNote, CreatePatientNoteRequest, PageResponse } from '../../../types';
import Card from '../../../components/common/Card';
import LoadingSpinner from '../../../components/common/LoadingSpinner';
import Badge from '../../../components/common/Badge';

interface Props {
  patientId: string;
  triggerOpenForm?: boolean;
  onFormOpened?: () => void;
}

const NOTE_TYPES = ['CLINICAL', 'FOLLOW_UP', 'OBSERVATION', 'HISTORY'];

export default function PatientNotesTab({ patientId, triggerOpenForm, onFormOpened }: Props) {
  const [notes, setNotes] = useState<PatientNote[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingNote, setEditingNote] = useState<PatientNote | null>(null);
  const [formData, setFormData] = useState<CreatePatientNoteRequest>({
    patientId,
    noteType: 'CLINICAL',
    title: '',
    content: '',
    isPrivate: false,
  });
  const [saving, setSaving] = useState(false);

  const fetchNotes = useCallback(async () => {
    try {
      setLoading(true);
      const response: PageResponse<PatientNote> = await patientMedicalRecordService.getPatientNotes(patientId);
      setNotes(response.content);
    } catch (error) {
      console.error('Error fetching notes:', error);
    } finally {
      setLoading(false);
    }
  }, [patientId]);

  useEffect(() => {
    fetchNotes();
  }, [fetchNotes]);

  useEffect(() => {
    if (triggerOpenForm) {
      setShowForm(true);
      onFormOpened?.();
    }
  }, [triggerOpenForm, onFormOpened]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.content.trim()) return;

    try {
      setSaving(true);
      if (editingNote) {
        await patientMedicalRecordService.updateNote(editingNote.id, formData);
      } else {
        await patientMedicalRecordService.createNote(formData);
      }
      await fetchNotes();
      resetForm();
    } catch (error) {
      console.error('Error saving note:', error);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (noteId: string) => {
    if (!confirm('Are you sure you want to delete this note?')) return;
    try {
      await patientMedicalRecordService.deleteNote(noteId);
      await fetchNotes();
    } catch (error) {
      console.error('Error deleting note:', error);
    }
  };

  const handleEdit = (note: PatientNote) => {
    setEditingNote(note);
    setFormData({
      patientId,
      noteType: note.noteType,
      title: note.title || '',
      content: note.content,
      isPrivate: note.isPrivate,
    });
    setShowForm(true);
  };

  const resetForm = () => {
    setShowForm(false);
    setEditingNote(null);
    setFormData({
      patientId,
      noteType: 'CLINICAL',
      title: '',
      content: '',
      isPrivate: false,
    });
  };

  const getNoteTypeColor = (type: string) => {
    switch (type) {
      case 'CLINICAL': return 'primary';
      case 'FOLLOW_UP': return 'info';
      case 'OBSERVATION': return 'warning';
      case 'HISTORY': return 'secondary';
      default: return 'secondary';
    }
  };

  return (
    <div className="space-y-4">
      {/* Form */}
      {showForm && (
        <Card className="border-2 border-blue-200">
          <form onSubmit={handleSubmit}>
            <div className="flex items-center justify-between mb-4">
              <h4 className="font-semibold text-gray-900">
                {editingNote ? 'Edit Note' : 'New Clinical Note'}
              </h4>
              <button type="button" onClick={resetForm} className="text-gray-500 hover:text-gray-700">
                <XMarkIcon className="h-5 w-5" />
              </button>
            </div>

            <div className="grid gap-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Note Type</label>
                  <select
                    value={formData.noteType}
                    onChange={(e) => setFormData({ ...formData, noteType: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  >
                    {NOTE_TYPES.map((type) => (
                      <option key={type} value={type}>{type.replace('_', ' ')}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Title (Optional)</label>
                  <input
                    type="text"
                    value={formData.title}
                    onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    placeholder="Note title..."
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Content *</label>
                <textarea
                  value={formData.content}
                  onChange={(e) => setFormData({ ...formData, content: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 min-h-[150px]"
                  placeholder="Enter your clinical notes here..."
                  required
                />
              </div>

              <div className="flex items-center gap-2">
                <input
                  type="checkbox"
                  id="isPrivate"
                  checked={formData.isPrivate}
                  onChange={(e) => setFormData({ ...formData, isPrivate: e.target.checked })}
                  className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                />
                <label htmlFor="isPrivate" className="text-sm text-gray-700">
                  Private note (only visible to you)
                </label>
              </div>

              <div className="flex justify-end gap-3">
                <button
                  type="button"
                  onClick={resetForm}
                  className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving || !formData.content.trim()}
                  className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50"
                >
                  {saving ? 'Saving...' : editingNote ? 'Update Note' : 'Save Note'}
                </button>
              </div>
            </div>
          </form>
        </Card>
      )}

      {/* Notes List */}
      {loading ? (
        <div className="flex justify-center py-8">
          <LoadingSpinner />
        </div>
      ) : notes.length === 0 ? (
        <Card>
          <div className="text-center py-8">
            <DocumentTextIcon className="mx-auto h-12 w-12 text-gray-400" />
            <h3 className="mt-2 text-sm font-medium text-gray-900">No notes yet</h3>
            <p className="mt-1 text-sm text-gray-500">Add your first clinical note for this patient</p>
          </div>
        </Card>
      ) : (
        <div className="space-y-4">
          {notes.map((note) => (
            <Card key={note.id}>
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-2">
                    <Badge variant={getNoteTypeColor(note.noteType) as any} size="sm">
                      {note.noteType.replace('_', ' ')}
                    </Badge>
                    {note.isPrivate && (
                      <Badge variant="warning" size="sm">Private</Badge>
                    )}
                    {note.title && (
                      <h4 className="font-semibold text-gray-900">{note.title}</h4>
                    )}
                  </div>
                  <p className="text-gray-700 whitespace-pre-wrap">{note.content}</p>
                  <div className="mt-3 flex items-center gap-4 text-xs text-gray-500">
                    <span>By: Dr. {note.doctorName}</span>
                    <span>{format(new Date(note.createdAt), 'MMM dd, yyyy HH:mm')}</span>
                    {note.updatedAt !== note.createdAt && (
                      <span>(edited)</span>
                    )}
                  </div>
                </div>
                <div className="flex gap-2 ml-4">
                  <button
                    onClick={() => handleEdit(note)}
                    className="p-2 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                  >
                    <PencilIcon className="h-5 w-5" />
                  </button>
                  <button
                    onClick={() => handleDelete(note.id)}
                    className="p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                  >
                    <TrashIcon className="h-5 w-5" />
                  </button>
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
