import React, { useState } from 'react';
import toast from 'react-hot-toast';
import { useApp } from '../context/AppContext';
import { InputField, SelectField, DateTimeField, Button, Modal, Card, EmptyState } from './FormComponents';
import { Trash2, Edit2, Plus } from 'lucide-react';

export const BatchManagement = () => {
  const { batches, courses, addBatch, deleteBatch, editBatch, getCourseName } = useApp();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [formData, setFormData] = useState({
    name: '',
    courseId: '',
    startTime: '',
    endTime: '',
  });
  const [error, setError] = useState('');
  const [deleteConfirm, setDeleteConfirm] = useState(null);

  const handleAddClick = () => {
    setEditingId(null);
    setFormData({
      name: '',
      courseId: '',
      startTime: '',
      endTime: '',
    });
    setError('');
    setIsModalOpen(true);
  };

  const handleEditClick = (batch) => {
    setEditingId(batch.id);
    setFormData({
      name: batch.name,
      courseId: batch.courseId,
      startTime: batch.startTime,
      endTime: batch.endTime,
    });
    setError('');
    setIsModalOpen(true);
  };

  const handleSubmit = () => {
    try {
      setError('');

      if (editingId) {
        editBatch(
          editingId,
          formData.name,
          formData.courseId,
          formData.startTime,
          formData.endTime
        );
        toast.success('Batch updated successfully');
      } else {
        addBatch(
          formData.name,
          formData.courseId,
          formData.startTime,
          formData.endTime
        );
        toast.success('Batch added successfully');
      }

      setIsModalOpen(false);
      setFormData({
        name: '',
        courseId: '',
        startTime: '',
        endTime: '',
      });
      setEditingId(null);
    } catch (err) {
      setError(err.message);
    }
  };

  const handleDelete = (id) => {
    try {
      deleteBatch(id);
      toast.success('Batch deleted successfully');
      setDeleteConfirm(null);
    } catch (err) {
      toast.error(err.message);
    }
  };

  const formatDateTime = (dateString) => {
    return new Date(dateString).toLocaleString();
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Batch Management</h2>
        <Button onClick={handleAddClick} variant="primary" className="flex items-center gap-2">
          <Plus size={20} /> Add Batch
        </Button>
      </div>

      {batches.length === 0 ? (
        <EmptyState message="No batches added yet. Create your first batch to get started." />
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {batches.map((batch) => (
            <Card key={batch.id}>
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
                {batch.name}
              </h3>
              <div className="space-y-1 text-sm text-gray-600 dark:text-gray-400 mb-4">
                <p><strong>Course:</strong> {getCourseName(batch.courseId)}</p>
                <p><strong>Start:</strong> {formatDateTime(batch.startTime)}</p>
                <p><strong>End:</strong> {formatDateTime(batch.endTime)}</p>
              </div>
              <div className="flex gap-2">
                <Button
                  onClick={() => handleEditClick(batch)}
                  variant="secondary"
                  className="flex-1 flex items-center justify-center gap-2"
                >
                  <Edit2 size={16} /> Edit
                </Button>
                <Button
                  onClick={() => setDeleteConfirm(batch.id)}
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
        title={editingId ? 'Edit Batch' : 'Add Batch'}
        onClose={() => setIsModalOpen(false)}
      >
        <InputField
          label="Batch Name"
          value={formData.name}
          onChange={(e) => setFormData({ ...formData, name: e.target.value })}
          placeholder="Enter batch name"
          error={error && formData.name === '' ? error : ''}
        />
        <SelectField
          label="Course"
          value={formData.courseId}
          onChange={(e) => setFormData({ ...formData, courseId: e.target.value })}
          options={courses}
          error={error && formData.courseId === '' ? error : ''}
        />
        <DateTimeField
          label="Start Time"
          value={formData.startTime}
          onChange={(e) => setFormData({ ...formData, startTime: e.target.value })}
          error={error && !formData.startTime ? error : ''}
        />
        <DateTimeField
          label="End Time"
          value={formData.endTime}
          onChange={(e) => setFormData({ ...formData, endTime: e.target.value })}
          error={error && !formData.endTime ? error : ''}
        />
        <div className="flex gap-2 justify-end mt-4">
          <Button variant="secondary" onClick={() => setIsModalOpen(false)}>
            Cancel
          </Button>
          <Button variant="primary" onClick={handleSubmit}>
            {editingId ? 'Update' : 'Add'} Batch
          </Button>
        </div>
      </Modal>

      {deleteConfirm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <Card className="max-w-sm">
            <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-4">
              Delete Batch?
            </h3>
            <p className="text-gray-700 dark:text-gray-300 mb-6">
              Are you sure you want to delete this batch? This action cannot be undone.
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
