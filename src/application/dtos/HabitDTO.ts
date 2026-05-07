export interface RecordHabitCompletionInput {
  habit_id: string;
  user_id: string;
  completed_at: Date;
}

export interface RecordHabitCompletionOutput {
  habit_id: string;
  current_streak: number;
  last_check_in_date: Date;
}
