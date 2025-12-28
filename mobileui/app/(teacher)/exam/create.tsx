import React from 'react';
import { ExamWizard, WizardStep } from '../../../components/exam-wizard/ExamWizard';
import { Step1BasicConfig } from '../../../components/exam-wizard/Step1BasicConfig';
import { Step2QuestionConfig } from '../../../components/exam-wizard/Step2QuestionConfig';
import { Step3ExamSettings } from '../../../components/exam-wizard/Step3ExamSettings';
import { Step4AIGeneration } from '../../../components/exam-wizard/Step4AIGeneration';
import { Step5OutputSelection } from '../../../components/exam-wizard/Step5OutputSelection';
import { useUIStore } from '../../../store/uiStore';
import { useRouter } from 'expo-router';
import { createExam, createQuestion, publishExam } from '../../../services/exam.service';

const examWizardSteps: WizardStep[] = [
  {
    id: 'basicConfig',
    title: 'Basic Info',
    description: 'Select course, material, and page ranges',
    icon: 'information-circle-outline',
    component: Step1BasicConfig,
  },
  {
    id: 'questionConfig',
    title: 'Questions',
    description: 'Configure question types and points',
    icon: 'list-outline',
    component: Step2QuestionConfig,
  },
  {
    id: 'examSettings',
    title: 'Settings',
    description: 'Set time limit, dates, and options',
    icon: 'settings-outline',
    component: Step3ExamSettings,
  },
  {
    id: 'aiGeneration',
    title: 'Generate',
    description: 'AI-powered question generation',
    icon: 'sparkles-outline',
    component: Step4AIGeneration,
  },
  {
    id: 'outputSelection',
    title: 'Output',
    description: 'Choose online or PDF format',
    icon: 'checkmark-done-outline',
    component: Step5OutputSelection,
  },
];

export default function CreateExamScreen() {
  const router = useRouter();
  const { showToast, setLoading } = useUIStore();

  const handleComplete = async (data: any) => {
    try {
      setLoading(true, 'Creating exam...');

      const basic = data.basicConfig;
      const settings = data.examSettings;

      if (!basic?.courseId || !basic?.examTitle || !settings) {
        throw new Error('Missing required exam information');
      }

      const exam = await createExam({
        course_id: basic.courseId,
        material_id: basic.materialId || null,
        title: basic.examTitle,
        time_limit_minutes: settings.durationMinutes,
        start_datetime: new Date(settings.startDate).toISOString(),
        end_datetime: new Date(settings.endDate).toISOString(),
        settings: {
          shuffle_questions: !!settings.shuffleQuestions,
          shuffle_options: !!settings.shuffleOptions,
          allow_retakes: !!settings.allowRetakes,
          max_attempts: settings.maxAttempts ?? 1,
          show_correct_answers: !!settings.showCorrectAnswers,
          show_results_immediately: !!settings.showResultsImmediately,
        },
      });

      const questions = (data.aiGeneration?.questions || []) as Array<any>;
      if (questions.length === 0) {
        throw new Error('No questions generated. Please generate questions before continuing.');
      }

      setLoading(true, 'Saving questions...');
      await Promise.all(
        questions.map((q: any, index: number) =>
          createQuestion({
            exam_id: exam.id,
            type:
              q.type === 'fillBlank'
                ? 'fill_blank'
                : q.type === 'openEnded'
                  ? 'open_ended'
                  : 'mcq',
            text: q.question,
            options: Array.isArray(q.options) ? q.options : undefined,
            correct_answer: q.correctAnswer,
            points: q.points,
            grading_rubric: q.rubric || undefined,
            order_index: index + 1,
          })
        )
      );

      // Publish if selected
      if (data.outputSelection.publishOnline) {
        setLoading(true, 'Publishing exam...');
        await publishExam(exam.id);
      }

      // Generate PDF if selected
      if (data.outputSelection.generatePDF) {
        // TODO: Generate PDF
        // await generateExamPDF(exam.id);
      }

      showToast('Exam created successfully!', 'success');
      router.back();
    } catch (error: any) {
      console.error('Create exam error:', error);
      throw error;
    } finally {
      setLoading(false);
    }
  };

  const handleSaveDraft = async (data: any) => {
    // TODO: Implement draft saving
    console.log('Saving draft...', data);
  };

  return (
    <ExamWizard
      steps={examWizardSteps}
      onComplete={handleComplete}
      onSaveDraft={handleSaveDraft}
    />
  );
}
