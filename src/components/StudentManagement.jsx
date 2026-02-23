import React, { useState, useMemo } from 'react';
import toast from 'react-hot-toast';
import { useApp } from '../context/AppContext';
import { InputField, SelectField, Button, Modal, Card, EmptyState } from './FormComponents';
import { Trash2, Edit2, Plus } from 'lucide-react';

export const StudentManagement = () => {
  const { students, courses, batches, addStudent, deleteStudent, editStudent, getBatchesByCourse, getCourseName, getBatchName } = useApp();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [formData, setFormData] = useState({
    name: '',
    courseId: '',
    batchId: '',
  });
  const [error, setError] = useState('');
  const [deleteConfirm, setDeleteConfirm] = useState(null);

  // Get batches for selected course
  const availableBatches = useMemo(() => {
    return formData.courseId ? getBatchesByCourse(formData.courseId) : [];
  }, [formData.courseId, getBatchesByCourse]);

  const handleAddClick = () => {
    setEditingId(null);
    setFormData({
      name: '',
      courseId: '',
      batchId: '',
    });
    setError('');
    setIsModalOpen(true);
  };

  const handleEditClick = (student) => {
    setEditingId(student.id);
    setFormData({
      name: student.name,
      courseId: student.courseId,
      batchId: student.batchId,
    });
    setError('');
    setIsModalOpen(true);
  };

  const handleSubmit = () => {
    try {
      setError('');

      if (editingId) {
        editStudent(editingId, formData.name, formData.courseId, formData.batchId);
        toast.success('Student updated successfully');
      } else {
        addStudent(formData.name, formData.courseId, formData.batchId);
        toast.success('Student added successfully');
      }

      setIsModalOpen(false);
      setFormData({
        name: '',
        courseId: '',
        batchId: '',
      });
      setEditingId(null);
    } catch (err) {
      setError(err.message);
    }
  };

  const handleDelete = (id) => {
    try {
      deleteStudent(id);
      toast.success('Student deleted successfully');
      setDeleteConfirm(null);
    } catch (err) {
      toast.error(err.message);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Student Management</h2>
        <Button onClick={handleAddClick} variant="primary" className="flex items-center gap-2">
          <Plus size={20} /> Add Student
        </Button>
      </div>

      {students.length === 0 ? (
        <EmptyState message="No students enrolled yet. Enroll your first student to get started." />
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-gray-100 dark:bg-gray-700">
              <tr>
                <th className="px-6 py-3 font-semibold text-gray-900 dark:text-white">Name</th>
                <th className="px-6 py-3 font-semibold text-gray-900 dark:text-white">Course</th>
                <th className="px-6 py-3 font-semibold text-gray-900 dark:text-white">Batch</th>
                <th className="px-6 py-3 font-semibold text-gray-900 dark:text-white">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
              {students.map((student) => (
                <tr key={student.id} className="hover:bg-gray-50 dark:hover:bg-gray-700">
                  <td className="px-6 py-4 text-gray-900 dark:text-white">{student.name}</td>
                  <td className="px-6 py-4 text-gray-600 dark:text-gray-400">
                    {getCourseName(student.courseId)}
                  </td>
                  <td className="px-6 py-4 text-gray-600 dark:text-gray-400">
                    {getBatchName(student.batchId)}
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex gap-2">
                      <Button
                        onClick={() => handleEditClick(student)}
                        variant="secondary"
                        className="flex items-center justify-center gap-1"
                      >
                        <Edit2 size={16} /> Edit
                      </Button>
                      <Button
                        onClick={() => setDeleteConfirm(student.id)}
                        variant="danger"
                        className="flex items-center justify-center gap-1"
                      >
                        <Trash2 size={16} /> Delete
                      </Button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <Modal
        isOpen={isModalOpen}
        title={editingId ? 'Edit Student' : 'Add Student'}
        onClose={() => setIsModalOpen(false)}
      >
        <InputField
          label="Student Name"
          value={formData.name}
          onChange={(e) => setFormData({ ...formData, name: e.target.value })}
          placeholder="Enter student name"
          error={error && formData.name === '' ? error : ''}
        />
        <SelectField
          label="Course"
          value={formData.courseId}
          onChange={(e) => {
            setFormData({ ...formData, courseId: e.target.value, batchId: '' });
          }}
          options={courses}
          error={error && formData.courseId === '' ? error : ''}
        />
        <SelectField
          label="Batch"
          value={formData.batchId}
          onChange={(e) => setFormData({ ...formData, batchId: e.target.value })}
          options={availableBatches}
          disabled={!formData.courseId}
          error={error && formData.batchId === '' ? error : ''}
        />
        <div className="flex gap-2 justify-end mt-4">
          <Button variant="secondary" onClick={() => setIsModalOpen(false)}>
            Cancel
          </Button>
          <Button variant="primary" onClick={handleSubmit}>
            {editingId ? 'Update' : 'Add'} Student
          </Button>
        </div>
      </Modal>

      {deleteConfirm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <Card className="max-w-sm">
            <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-4">
              Delete Student?
            </h3>
            <p className="text-gray-700 dark:text-gray-300 mb-6">
              Are you sure you want to remove this student? This action cannot be undone.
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
