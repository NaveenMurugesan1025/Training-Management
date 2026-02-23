import React, { useState } from 'react';
import toast from 'react-hot-toast';
import { useApp } from '../context/AppContext';
import { InputField, MultiSelectField, Button, Modal, Card, EmptyState } from './FormComponents';
import { Trash2, Edit2, Plus } from 'lucide-react';

export const CourseManagement = () => {
  const { courses, subjects, addCourse, deleteCourse, editCourse, getSubjectNames } = useApp();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [formData, setFormData] = useState({ name: '', subjectIds: [] });
  const [error, setError] = useState('');
  const [deleteConfirm, setDeleteConfirm] = useState(null);

  const handleAddClick = () => {
    setEditingId(null);
    setFormData({ name: '', subjectIds: [] });
    setError('');
    setIsModalOpen(true);
  };

  const handleEditClick = (course) => {
    setEditingId(course.id);
    setFormData({ name: course.name, subjectIds: course.subjectIds });
    setError('');
    setIsModalOpen(true);
  };

  const handleSubmit = () => {
    try {
      setError('');

      if (editingId) {
        editCourse(editingId, formData.name, formData.subjectIds);
        toast.success('Course updated successfully');
      } else {
        addCourse(formData.name, formData.subjectIds);
        toast.success('Course added successfully');
      }

      setIsModalOpen(false);
      setFormData({ name: '', subjectIds: [] });
      setEditingId(null);
    } catch (err) {
      setError(err.message);
    }
  };

  const handleDelete = (id) => {
    try {
      deleteCourse(id);
      toast.success('Course deleted successfully');
      setDeleteConfirm(null);
    } catch (err) {
      toast.error(err.message);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Course Management</h2>
        <Button onClick={handleAddClick} variant="primary" className="flex items-center gap-2">
          <Plus size={20} /> Add Course
        </Button>
      </div>

      {courses.length === 0 ? (
        <EmptyState message="No courses added yet. Create your first course to get started." />
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {courses.map((course) => (
            <Card key={course.id}>
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
                {course.name}
              </h3>
              <p className="text-sm text-gray-600 dark:text-gray-400 mb-4">
                <strong>Subjects:</strong> {getSubjectNames(course.subjectIds).join(', ')}
              </p>
              <div className="flex gap-2">
                <Button
                  onClick={() => handleEditClick(course)}
                  variant="secondary"
                  className="flex-1 flex items-center justify-center gap-2"
                >
                  <Edit2 size={16} /> Edit
                </Button>
                <Button
                  onClick={() => setDeleteConfirm(course.id)}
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
        title={editingId ? 'Edit Course' : 'Add Course'}
        onClose={() => setIsModalOpen(false)}
      >
        <InputField
          label="Course Name"
          value={formData.name}
          onChange={(e) => setFormData({ ...formData, name: e.target.value })}
          placeholder="Enter course name"
          error={error && formData.name === '' ? error : ''}
        />
        <MultiSelectField
          label="Subjects (Select at least 2)"
          value={formData.subjectIds}
          onChange={(subjectIds) => setFormData({ ...formData, subjectIds })}
          options={subjects}
          error={error && formData.subjectIds.length < 2 ? error : ''}
        />
        <div className="flex gap-2 justify-end mt-4">
          <Button variant="secondary" onClick={() => setIsModalOpen(false)}>
            Cancel
          </Button>
          <Button variant="primary" onClick={handleSubmit}>
            {editingId ? 'Update' : 'Add'} Course
          </Button>
        </div>
      </Modal>

      {deleteConfirm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <Card className="max-w-sm">
            <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-4">
              Delete Course?
            </h3>
            <p className="text-gray-700 dark:text-gray-300 mb-6">
              Are you sure you want to delete this course? This action cannot be undone.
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
