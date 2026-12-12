export interface QuizProgram {
  id: number
  school_name: string
  program_name: string
  description?: string
  registration_fee: number
  start_date?: Date
  end_date?: Date
  is_active: boolean
  is_completed: boolean
  results_published: boolean
  created_at: Date
  updated_at: Date
}

export interface Participant {
  id: number
  quiz_program_id: number
  participation_id: string
  user_id: string
  full_name: string
  matric_number: string
  level: 100 | 200 | 300
  email: string
  phone?: string
  paid: boolean
  payment_reference?: string
  registered_at: Date
  started_at?: Date
  submitted_at?: Date
  score?: number
  raw_points?: number
  in_use: boolean
  disqualified: boolean
  violation_count: number
  bank_details_submitted: boolean
  payment_sent: boolean
}

export interface Question {
  id: number
  quiz_program_id: number
  question_text: string
  option_a: string
  option_b: string
  option_c: string
  option_d: string
  option_e?: string
  correct_option: "A" | "B" | "C" | "D" | "E"
  points: 3.99 | 4.5
  difficulty: "standard" | "hard"
  tags?: string
  created_at: Date
  updated_at: Date
}

export interface QuizAttempt {
  id: number
  participation_id: string
  question_id: number
  selected_answer?: "A" | "B" | "C" | "D" | "E"
  is_correct?: boolean
  answered_at?: Date
  time_taken?: number
  created_at: Date
}

export interface BankDetails {
  id: number
  participation_id: string
  full_name: string
  bank_name: string
  account_number: string
  phone?: string
  submitted_at: Date
  verified: boolean
  paid: boolean
  paid_at?: Date
}

export interface ViolationLog {
  id: number
  participation_id: string
  violation_type: string
  occurred_at: Date
  returned_at?: Date
  ip_address?: string
}
