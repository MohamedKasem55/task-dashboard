export type ActivityAction = 'created' | 'updated' | 'deleted' | 'completed' | 'status_changed';

export interface Activity {
  id: string;
  taskId: string;
  taskTitle: string;
  action: ActivityAction;
  performedBy: string;
  timestamp: Date;
  details?: string;
}
