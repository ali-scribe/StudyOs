import { addDays, subDays } from 'date-fns';
import { AppState, Assessment, Module, Resource, Subject, StudySession } from './types';

const today = new Date();

const subjects: Subject[] = ['CS301', 'CS301P', 'CS401', 'CS401P', 'CS504', 'CS610', 'CS610P', 'MGT501'];

const generateModules = (): Module[] => {
  const modules: Module[] = [];
  subjects.forEach(subject => {
    for (let i = 1; i <= 15; i++) {
      modules.push({
        id: `${subject}-m${i}`,
        subject,
        title: `Module ${i}`,
        description: `Topics and concepts covered in ${subject} Module ${i}`,
        status: i <= 3 ? 'Completed' : (i === 4 ? 'In Progress' : 'Pending'),
        moduleNumber: i,
      });
    }
  });
  return modules;
};

const generateAssessments = (): Assessment[] => {
  return [
    {
      id: 'a1',
      title: 'CS301 Assignment 1',
      type: 'Assignment',
      dueDate: addDays(today, 3).toISOString(),
      description: 'Implement a binary search tree and write an analysis report on time complexity.',
      relatedModuleIds: ['CS301-m1', 'CS301-m2', 'CS301-m3', 'CS301-m4', 'CS301-m5'],
      requiredConcepts: ['Binary Trees', 'Time Complexity', 'Recursion'],
    },
    {
      id: 'a2',
      title: 'MGT501 GDB 1',
      type: 'GDB',
      dueDate: addDays(today, 1).toISOString(),
      description: 'Discuss the impact of remote work on employee motivation.',
      relatedModuleIds: ['MGT501-m1', 'MGT501-m2'],
      requiredConcepts: ['Maslows Hierarchy', 'Remote Work Dynamics'],
    },
    {
      id: 'a3',
      title: 'CS504 Quiz 2',
      type: 'Quiz',
      dueDate: addDays(today, 7).toISOString(),
      description: 'Multiple choice questions on Software Engineering design patterns.',
      relatedModuleIds: ['CS504-m5', 'CS504-m6', 'CS504-m7'],
      requiredConcepts: ['Singleton', 'Factory Pattern', 'Observer Pattern'],
    },
    {
      id: 'a4',
      title: 'CS610 Assignment 2',
      type: 'Assignment',
      dueDate: addDays(today, 12).toISOString(),
      description: 'Subnetting and IP addressing lab task.',
      relatedModuleIds: ['CS610-m8', 'CS610-m9'],
      requiredConcepts: ['CIDR', 'Subnet Masks', 'IPv4'],
    },
    {
      id: 'a5',
      title: 'CS401 Quiz 1',
      type: 'Quiz',
      dueDate: subDays(today, 2).toISOString(), // Past
      description: 'Assembly basics and registers.',
      relatedModuleIds: ['CS401-m1', 'CS401-m2'],
      requiredConcepts: ['AX, BX, CX, DX', 'MOV Instruction'],
    }
  ];
};

const generateResources = (): Resource[] => {
  return [
    {
      id: 'r1',
      subject: 'CS301',
      category: 'Highlighted Handouts',
      label: 'Tree Data Structures Handout',
      driveLink: 'https://drive.google.com/example-cs301-trees',
    },
    {
      id: 'r2',
      subject: 'MGT501',
      category: 'Short Notes',
      label: 'Motivation Theories Summary',
      driveLink: 'https://drive.google.com/example-mgt501-notes',
    },
    {
      id: 'r3',
      subject: 'CS504',
      category: 'Midterm Preparation',
      label: 'Midterm Solved Past Papers',
      driveLink: 'https://drive.google.com/example-cs504-mid',
    }
  ];
};

const generateStudyHistory = (): StudySession[] => {
  const history: StudySession[] = [];
  const todayVal = new Date();
  const hours = [2.5, 3.2, 1.8, 4.5, 2.0, 3.8, 1.5];
  for (let i = 6; i >= 0; i--) {
    const d = subDays(todayVal, i);
    const dateStr = d.toISOString().split('T')[0];
    history.push({
      date: dateStr,
      hours: hours[6 - i]
    });
  }
  return history;
};

export const defaultState: AppState = {
  modules: generateModules(),
  assessments: generateAssessments(),
  resources: generateResources(),
  remindersEnabled: false,
  theme: 'dark',
  studyHistory: generateStudyHistory(),
};
