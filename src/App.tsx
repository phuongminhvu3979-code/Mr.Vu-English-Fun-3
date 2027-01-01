import { useCallback, useState } from 'react';
import type { CompletedRecord, SkillKey, StudentProfile } from './types/curriculum';
import { getLocalHistory } from './services/api';
import { StartScreen } from './components/StartScreen';
import { LearningWorkspace } from './components/LearningWorkspace';

function loadSavedProfile(): StudentProfile {
  try {
    const raw = localStorage.getItem('gs9_profile');
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<StudentProfile>;
      if (parsed.studentName && parsed.studentClass) {
        return {
          studentName: parsed.studentName,
          studentClass: parsed.studentClass,
        };
      }
    }
  } catch {
    // ignore
  }
  return { studentName: '', studentClass: '9.1' };
}

export default function App() {
  const saved = loadSavedProfile();
  const [student, setStudent] = useState<StudentProfile>(saved);
  const [unitNumber, setUnitNumber] = useState<number>(1);
  const [skill, setSkill] = useState<SkillKey>('vocabulary');
  const [started, setStarted] = useState<boolean>(false);
  const [history, setHistory] = useState<CompletedRecord[]>(() => getLocalHistory());

  const refreshHistory = useCallback(() => {
    setHistory(getLocalHistory());
  }, []);

  const handleStart = (config: {
    studentName: string;
    studentClass: string;
    unitNumber: number;
    skill: SkillKey;
  }) => {
    const profile: StudentProfile = {
      studentName: config.studentName,
      studentClass: config.studentClass,
    };
    setStudent(profile);
    setUnitNumber(config.unitNumber);
    setSkill(config.skill);
    setStarted(true);
    try {
      localStorage.setItem('gs9_profile', JSON.stringify(profile));
    } catch {
      // ignore
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  if (!started) {
    return (
      <StartScreen
        initialName={student.studentName}
        initialClass={student.studentClass}
        initialUnit={unitNumber}
        initialSkill={skill}
        history={history}
        onStart={handleStart}
      />
    );
  }

  return (
    <LearningWorkspace
      student={student}
      unitNumber={unitNumber}
      skill={skill}
      onChangeUnit={(u) => {
        setUnitNumber(u);
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }}
      onChangeSkill={(s) => {
        setSkill(s);
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }}
      onBackToStart={() => {
        refreshHistory();
        setStarted(false);
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }}
      onRecordSaved={refreshHistory}
    />
  );
}
