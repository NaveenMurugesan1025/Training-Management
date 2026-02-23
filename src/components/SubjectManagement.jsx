import React, { useState } from 'react';
import toast from 'react-hot-toast';
import { useApp } from '../context/AppContext';
import { InputField, Button, Modal, Card, EmptyState } from './FormComponents';
import { Trash2, Edit2, Plus } from 'lucide-react';

export const SubjectManagement = () => {
  const { subjects, addSubject, deleteSubject, editSubject } = useApp();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [formData, setFormData] = useState({ name: '' });
  const [error, setError] = useState('');
  const [deleteConfirm, setDeleteConfirm] = useState(null);

  const handleAddClick = () => {
    setEditingId(null);
    setFormData({ name: '' });
    setError('');
    setIsModalOpen(true);
  };

  const handleEditClick = (subject) => {
    setEditingId(subject.id);
    setFormData({ name: subject.name });
    setError('');
    setIsModalOpen(true);
  };

  const handleSubmit = () => {
    try {
      setError('');
      if (!formData.name.trim()) {
        setError('Subject name is required');
        return;
      }

      if (editingId) {
        editSubject(editingId, formData.name);
        toast.success('Subject updated successfully');
      } else {
        addSubject(formData.name);
        toast.success('Subject added successfully');
      }

      setIsModalOpen(false);
      setFormData({ name: '' });
      setEditingId(null);
    } catch (err) {
      setError(err.message);
    }
  };

  const handleDelete = (id) => {
    try {
      deleteSubject(id);
      toast.success('Subject deleted successfully');
      setDeleteConfirm(null);
    } catch (err) {
      toast.error(err.message);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Subject Management</h2>
        <Button onClick={handleAddClick} variant="primary" className="flex items-center gap-2">
          <Plus size={20} /> Add Subject
        </Button>
      </div>

      {subjects.length === 0 ? (
        <EmptyState message="No subjects added yet. Create your first subject to get started." />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {subjects.map((subject) => (
            <Card key={subject.id} className="flex flex-col justify-between">
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
                {subject.name}
              </h3>
              <div className="flex gap-2">
                <Button
                  onClick={() => handleEditClick(subject)}
                  variant="secondary"
                  className="flex-1 flex items-center justify-center gap-2"
                >
                  <Edit2 size={16} /> Edit
                </Button>
                <Button
                  onClick={() => setDeleteConfirm(subject.id)}
                  variant="danger"
                  className="flex-1 flex items-center justify-center gap-2"
                >
                  <Trash2 size={16} /> Delete
                </Button>
              </div>
            </Card>
          ))}
        </div>
      )}

      <Modal
        isOpen={isModalOpen}
        title={editingId ? 'Edit Subject' : 'Add Subject'}
        onClose={() => setIsModalOpen(false)}
      >
        <InputField
          label="Subject Name"
          value={formData.name}
          onChange={(e) => setFormData({ name: e.target.value })}
          placeholder="Enter subject name"
          error={error}
        />
        <div className="flex gap-2 justify-end mt-4">
          <Button variant="secondary" onClick={() => setIsModalOpen(false)}>
            Cancel
          </Button>
          <Button variant="primary" onClick={handleSubmit}>
            {editingId ? 'Update' : 'Add'} Subject
          </Button>
        </div>
      </Modal>

      {deleteConfirm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <Card className="max-w-sm">
            <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-4">
              Delete Subject?
            </h3>
            <p className="text-gray-700 dark:text-gray-300 mb-6">
              Are you sure you want to delete this subject? This action cannot be undone.
            </p>
            <div className="flex gap-2 justify-end">
              <Button variant="secondary" onClick={() => setDeleteConfirm(null)}>
                Cancel
              </Button>
              <Button
                variant="danger"
                onClick={() => handleDelete(deleteConfirm)}
              >
                Delete
              </Button>
            </div>
          </Card>
        </div>
      )}
    </div>
  );
};
