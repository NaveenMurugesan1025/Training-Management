import React, { createContext, useState, useCallback, useEffect } from 'react';

export const AppContext = createContext();

// Utility function to generate unique ID
const generateId = () => Math.random().toString(36).substr(2, 9);

// Normalize string for comparison
const normalizeString = (str) => str.trim().toLowerCase();

// Storage keys
const STORAGE_KEYS = {
  SUBJECTS: 'tm_subjects',
  COURSES: 'tm_courses',
  BATCHES: 'tm_batches',
  STUDENTS: 'tm_students',
};

export const AppProvider = ({ children }) => {
  const [subjects, setSubjects] = useState([]);
  const [courses, setCourses] = useState([]);
  const [batches, setBatches] = useState([]);
  const [students, setStudents] = useState([]);
  const [darkMode, setDarkMode] = useState(false);

  // Load from localStorage on mount
  useEffect(() => {
    try {
      const savedSubjects = localStorage.getItem(STORAGE_KEYS.SUBJECTS);
      const savedCourses = localStorage.getItem(STORAGE_KEYS.COURSES);
      const savedBatches = localStorage.getItem(STORAGE_KEYS.BATCHES);
      const savedStudents = localStorage.getItem(STORAGE_KEYS.STUDENTS);
      const savedDarkMode = localStorage.getItem('tm_darkMode');

      if (savedSubjects) setSubjects(JSON.parse(savedSubjects));
      if (savedCourses) setCourses(JSON.parse(savedCourses));
      if (savedBatches) setBatches(JSON.parse(savedBatches));
      if (savedStudents) setStudents(JSON.parse(savedStudents));
      if (savedDarkMode) setDarkMode(JSON.parse(savedDarkMode));
    } catch (error) {
      console.error('Error loading data from localStorage:', error);
    }
  }, []);

  // Persist to localStorage whenever data changes
  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.SUBJECTS, JSON.stringify(subjects));
  }, [subjects]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.COURSES, JSON.stringify(courses));
  }, [courses]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.BATCHES, JSON.stringify(batches));
  }, [batches]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.STUDENTS, JSON.stringify(students));
  }, [students]);

  useEffect(() => {
    localStorage.setItem('tm_darkMode', JSON.stringify(darkMode));
    if (darkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [darkMode]);

  // SUBJECT MANAGEMENT
  const addSubject = useCallback((name) => {
    const normalizedName = normalizeString(name);

    // Validation: Check if subject already exists (case-insensitive)
    if (subjects.some((s) => normalizeString(s.name) === normalizedName)) {
      throw new Error('Subject already exists');
    }

    const newSubject = {
      id: generateId(),
      name: name.trim(),
      createdAt: new Date().toISOString(),
    };

    setSubjects((prev) => [...prev, newSubject]);
    return newSubject;
  }, [subjects]);

  const deleteSubject = useCallback((subjectId) => {
    // Validation: Check if subject is used in any course
    const isUsedInCourse = courses.some((course) =>
      course.subjectIds.includes(subjectId)
    );

    if (isUsedInCourse) {
      throw new Error('Cannot delete subject. It is associated with one or more courses.');
    }

    setSubjects((prev) => prev.filter((s) => s.id !== subjectId));
  }, [courses]);

  const editSubject = useCallback((subjectId, newName) => {
    const normalizedName = normalizeString(newName);

    // Check for duplicates (excluding self)
    if (subjects.some((s) => s.id !== subjectId && normalizeString(s.name) === normalizedName)) {
      throw new Error('Subject with this name already exists');
    }

    setSubjects((prev) =>
      prev.map((s) => (s.id === subjectId ? { ...s, name: newName.trim() } : s))
    );
  }, [subjects]);

  // COURSE MANAGEMENT
  const addCourse = useCallback((name, subjectIds) => {
    const normalizedName = normalizeString(name);

    // Validation: Course name is mandatory
    if (!name.trim()) {
      throw new Error('Course name is required');
    }

    // Validation: Minimum 2 subjects required
    if (!Array.isArray(subjectIds) || subjectIds.length < 2) {
      throw new Error('Minimum 2 subjects required');
    }

    // Validation: Duplicate courses prevented (case-insensitive)
    if (courses.some((c) => normalizeString(c.name) === normalizedName)) {
      throw new Error('Course already exists');
    }

    // Validation: Ensure all subjects exist
    subjectIds.forEach((id) => {
      if (!subjects.some((s) => s.id === id)) {
        throw new Error('One or more selected subjects do not exist');
      }
    });

    const newCourse = {
      id: generateId(),
      name: name.trim(),
      subjectIds: [...new Set(subjectIds)], // Remove duplicates
      createdAt: new Date().toISOString(),
    };

    setCourses((prev) => [...prev, newCourse]);
    return newCourse;
  }, [courses, subjects]);

  const deleteCourse = useCallback((courseId) => {
    // Validation: Check if course has batches
    const courseHasBatches = batches.some((b) => b.courseId === courseId);

    if (courseHasBatches) {
      throw new Error('Cannot delete course. It has associated batches.');
    }

    setCourses((prev) => prev.filter((c) => c.id !== courseId));
  }, [batches]);

  const editCourse = useCallback((courseId, newName, subjectIds) => {
    const normalizedName = normalizeString(newName);

    if (!newName.trim()) {
      throw new Error('Course name is required');
    }

    if (!Array.isArray(subjectIds) || subjectIds.length < 2) {
      throw new Error('Minimum 2 subjects required');
    }

    if (courses.some((c) => c.id !== courseId && normalizeString(c.name) === normalizedName)) {
      throw new Error('Course with this name already exists');
    }

    subjectIds.forEach((id) => {
      if (!subjects.some((s) => s.id === id)) {
        throw new Error('One or more selected subjects do not exist');
      }
    });

    setCourses((prev) =>
      prev.map((c) =>
        c.id === courseId
          ? { ...c, name: newName.trim(), subjectIds: [...new Set(subjectIds)] }
          : c
      )
    );
  }, [courses, subjects]);

  // BATCH MANAGEMENT
  const addBatch = useCallback((name, courseId, startTime, endTime) => {
    // Validation: Batch name required
    if (!name.trim()) {
      throw new Error('Batch name is required');
    }

    // Validation: Start time must be before end time
    if (new Date(startTime) >= new Date(endTime)) {
      throw new Error('Start time must be before end time');
    }

    // Validation: Batch must reference a valid course
    if (!courses.some((c) => c.id === courseId)) {
      throw new Error('Selected course does not exist');
    }

    // Validation: Duplicate batch names under same course must be prevented
    if (
      batches.some(
        (b) =>
          b.courseId === courseId && normalizeString(b.name) === normalizeString(name)
      )
    ) {
      throw new Error('Batch with this name already exists for this course');
    }

    const newBatch = {
      id: generateId(),
      name: name.trim(),
      courseId,
      startTime,
      endTime,
      createdAt: new Date().toISOString(),
    };

    setBatches((prev) => [...prev, newBatch]);
    return newBatch;
  }, [batches, courses]);

  const deleteBatch = useCallback((batchId) => {
    // Validation: A batch cannot be deleted if students are assigned
    const batchHasStudents = students.some((s) => s.batchId === batchId);

    if (batchHasStudents) {
      throw new Error('Cannot delete batch. Students are enrolled in this batch.');
    }

    setBatches((prev) => prev.filter((b) => b.id !== batchId));
  }, [students]);

  const editBatch = useCallback((batchId, newName, courseId, startTime, endTime) => {
    if (!newName.trim()) {
      throw new Error('Batch name is required');
    }

    if (new Date(startTime) >= new Date(endTime)) {
      throw new Error('Start time must be before end time');
    }

    if (!courses.some((c) => c.id === courseId)) {
      throw new Error('Selected course does not exist');
    }

    if (
      batches.some(
        (b) =>
          b.id !== batchId &&
          b.courseId === courseId &&
          normalizeString(b.name) === normalizeString(newName)
      )
    ) {
      throw new Error('Batch with this name already exists for this course');
    }

    setBatches((prev) =>
      prev.map((b) =>
        b.id === batchId
          ? { ...b, name: newName.trim(), courseId, startTime, endTime }
          : b
      )
    );
  }, [batches, courses]);

  // STUDENT MANAGEMENT
  const addStudent = useCallback((name, courseId, batchId) => {
    // Validation: Name mandatory
    if (!name.trim()) {
      throw new Error('Student name is required');
    }

    // Validation: Course mandatory
    if (!courseId) {
      throw new Error('Course is required');
    }

    // Validation: Batch mandatory
    if (!batchId) {
      throw new Error('Batch is required');
    }

    // Validation: Course exists
    if (!courses.some((c) => c.id === courseId)) {
      throw new Error('Selected course does not exist');
    }

    // Validation: Batch exists and belongs to selected course
    const batch = batches.find((b) => b.id === batchId);
    if (!batch || batch.courseId !== courseId) {
      throw new Error('Selected batch is invalid for this course');
    }

    // Validation: Student cannot enroll in overlapping batches (time conflict validation)
    const studentBatches = students
      .filter((s) => s.name === name.trim())
      .map((s) => batches.find((b) => b.id === s.batchId))
      .filter(Boolean);

    const hasTimeConflict = studentBatches.some((existingBatch) => {
      const existingStart = new Date(existingBatch.startTime);
      const existingEnd = new Date(existingBatch.endTime);
      const newStart = new Date(batch.startTime);
      const newEnd = new Date(batch.endTime);

      return !(existingEnd <= newStart || existingStart >= newEnd);
    });

    if (hasTimeConflict) {
      throw new Error('Student has a time conflict with another batch');
    }

    // Validation: Duplicate student entries must be prevented
    if (students.some((s) => s.name === name.trim() && s.batchId === batchId)) {
      throw new Error('Student is already enrolled in this batch');
    }

    const newStudent = {
      id: generateId(),
      name: name.trim(),
      courseId,
      batchId,
      createdAt: new Date().toISOString(),
    };

    setStudents((prev) => [...prev, newStudent]);
    return newStudent;
  }, [students, courses, batches]);

  const deleteStudent = useCallback((studentId) => {
    setStudents((prev) => prev.filter((s) => s.id !== studentId));
  }, []);

  const editStudent = useCallback((studentId, newName, courseId, batchId) => {
    if (!newName.trim()) {
      throw new Error('Student name is required');
    }

    if (!courseId) {
      throw new Error('Course is required');
    }

    if (!batchId) {
      throw new Error('Batch is required');
    }

    if (!courses.some((c) => c.id === courseId)) {
      throw new Error('Selected course does not exist');
    }

    const batch = batches.find((b) => b.id === batchId);
    if (!batch || batch.courseId !== courseId) {
      throw new Error('Selected batch is invalid for this course');
    }

    const currentStudent = students.find((s) => s.id === studentId);
    if (!currentStudent) {
      throw new Error('Student not found');
    }

    // Check for time conflicts (excluding self)
    const studentBatches = students
      .filter((s) => s.name === newName.trim() && s.id !== studentId)
      .map((s) => batches.find((b) => b.id === s.batchId))
      .filter(Boolean);

    const hasTimeConflict = studentBatches.some((existingBatch) => {
      const existingStart = new Date(existingBatch.startTime);
      const existingEnd = new Date(existingBatch.endTime);
      const newStart = new Date(batch.startTime);
      const newEnd = new Date(batch.endTime);

      return !(existingEnd <= newStart || existingStart >= newEnd);
    });

    if (hasTimeConflict) {
      throw new Error('Student has a time conflict with another batch');
    }

    setStudents((prev) =>
      prev.map((s) =>
        s.id === studentId
          ? { ...s, name: newName.trim(), courseId, batchId }
          : s
      )
    );
  }, [students, courses, batches]);

  // Get batch by course
  const getBatchesByCourse = useCallback((courseId) => {
    return batches.filter((b) => b.courseId === courseId);
  }, [batches]);

  // Get subject names
  const getSubjectNames = useCallback((subjectIds) => {
    return subjectIds
      .map((id) => subjects.find((s) => s.id === id)?.name)
      .filter(Boolean);
  }, [subjects]);

  // Get course name
  const getCourseName = useCallback((courseId) => {
    return courses.find((c) => c.id === courseId)?.name || '';
  }, [courses]);

  // Get batch name
  const getBatchName = useCallback((batchId) => {
    return batches.find((b) => b.id === batchId)?.name || '';
  }, [batches]);

  // Statistics
  const stats = {
    totalSubjects: subjects.length,
    totalCourses: courses.length,
    totalBatches: batches.length,
    totalStudents: students.length,
  };

  const value = {
    // Data
    subjects,
    courses,
    batches,
    students,
    darkMode,

    // Subject operations
    addSubject,
    deleteSubject,
    editSubject,

    // Course operations
    addCourse,
    deleteCourse,
    editCourse,

    // Batch operations
    addBatch,
    deleteBatch,
    editBatch,
    getBatchesByCourse,

    // Student operations
    addStudent,
    deleteStudent,
    editStudent,

    // Utilities
    getSubjectNames,
    getCourseName,
    getBatchName,

    // Theme
    setDarkMode,

    // Stats
    stats,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
};

export const useApp = () => {
  const context = React.useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within AppProvider');
  }
  return context;
};
