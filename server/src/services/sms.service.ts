import twilio from 'twilio';
import { logger } from '../utils/logger';

const accountSid = process.env.TWILIO_ACCOUNT_SID || '';
const authToken = process.env.TWILIO_AUTH_TOKEN || '';
const twilioPhoneNumber = process.env.TWILIO_PHONE_NUMBER || '';

if (!accountSid || !authToken || !twilioPhoneNumber) {
  logger.warn('Twilio credentials not configured. SMS functionality will be disabled.');
}

const twilioClient = accountSid && authToken ? twilio(accountSid, authToken) : null;

export interface SMSTemplate {
  type: 'pin_delivery' | 'exam_available' | 'exam_reminder' | 'grades_available';
  data: {
    studentName?: string;
    courseName?: string;
    pin?: string;
    examTitle?: string;
    deadline?: string;
    hoursRemaining?: number;
    score?: string;
    appUrl?: string;
  };
}

function formatSMSMessage(template: SMSTemplate): string {
  const { type, data } = template;

  switch (type) {
    case 'pin_delivery':
      return `Hello ${data.studentName}, your PIN for ${data.courseName} is: ${data.pin}. Login at ${data.appUrl}. Expires in 30 days.`;

    case 'exam_available':
      return `${data.courseName} exam "${data.examTitle}" is now available. Deadline: ${data.deadline}. Login to start.`;

    case 'exam_reminder':
      return `Reminder: ${data.courseName} exam "${data.examTitle}" due in ${data.hoursRemaining} hours. Don't miss it!`;

    case 'grades_available':
      return `Your ${data.courseName} exam has been graded. Score: ${data.score}. Check your results now.`;

    default:
      throw new Error(`Unknown SMS template type: ${type}`);
  }
}

export async function sendSMS(
  to: string,
  template: SMSTemplate
): Promise<{ success: boolean; messageId?: string; error?: string }> {
  if (!twilioClient) {
    logger.error('Twilio client not initialized. Cannot send SMS.');
    return {
      success: false,
      error: 'SMS service not configured',
    };
  }

  // Format phone number (ensure it starts with +)
  const formattedPhone = to.startsWith('+') ? to : `+${to}`;

  try {
    const message = formatSMSMessage(template);

    logger.info(`Sending SMS to ${formattedPhone}: ${template.type}`);

    const response = await twilioClient.messages.create({
      body: message,
      from: twilioPhoneNumber,
      to: formattedPhone,
    });

    logger.info(`SMS sent successfully. SID: ${response.sid}`);

    return {
      success: true,
      messageId: response.sid,
    };
  } catch (error: any) {
    logger.error('Failed to send SMS:', error);
    return {
      success: false,
      error: error.message || 'Failed to send SMS',
    };
  }
}

export async function sendPINSMS(
  studentName: string,
  phone: string,
  courseName: string,
  pin: string
): Promise<boolean> {
  const result = await sendSMS(phone, {
    type: 'pin_delivery',
    data: {
      studentName,
      courseName,
      pin,
      appUrl: 'https://yourdomain.com', // Update with actual URL
    },
  });

  return result.success;
}

export async function sendExamAvailableNotification(
  phone: string,
  courseName: string,
  examTitle: string,
  deadline: string
): Promise<boolean> {
  const result = await sendSMS(phone, {
    type: 'exam_available',
    data: {
      courseName,
      examTitle,
      deadline,
    },
  });

  return result.success;
}

export async function sendExamReminderNotification(
  phone: string,
  courseName: string,
  examTitle: string,
  hoursRemaining: number
): Promise<boolean> {
  const result = await sendSMS(phone, {
    type: 'exam_reminder',
    data: {
      courseName,
      examTitle,
      hoursRemaining,
    },
  });

  return result.success;
}

export async function sendGradesAvailableNotification(
  phone: string,
  courseName: string,
  score: string
): Promise<boolean> {
  const result = await sendSMS(phone, {
    type: 'grades_available',
    data: {
      courseName,
      score,
    },
  });

  return result.success;
}

// Test SMS function (for development)
export async function sendTestSMS(to: string): Promise<boolean> {
  if (!twilioClient) {
    logger.error('Twilio not configured');
    return false;
  }

  try {
    const response = await twilioClient.messages.create({
      body: 'Test message from Distance Education System',
      from: twilioPhoneNumber,
      to: to.startsWith('+') ? to : `+${to}`,
    });

    logger.info(`Test SMS sent. SID: ${response.sid}`);
    return true;
  } catch (error: any) {
    logger.error('Test SMS failed:', error);
    return false;
  }
}
