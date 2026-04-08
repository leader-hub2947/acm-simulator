export interface VolunteerActivityVO {
  id: string | number;
  title: string;
  description: string;
  location: string;
  activityTime: string;
  duration: number;
  maxParticipants: number;
  currentParticipants: number;
  remainingQuota: number;
  activityStatus: string;
  contactPerson: string;
  contactPhone: string;
  createTime: string;
  remark: string;
  hasRegistered: boolean;
  registrationStatus: string;
}

export interface VolunteerActivityForm {
  id?: string | number;
  title: string;
  description?: string;
  location: string;
  activityTime: string;
  duration: number;
  maxParticipants: number;
  activityStatus?: string;
  contactPerson?: string;
  contactPhone?: string;
  remark?: string;
}

export interface VolunteerActivityQuery extends PageQuery {
  title?: string;
  location?: string;
  activityStatus?: string;
  beginActivityTime?: string;
  endActivityTime?: string;
}

export interface VolunteerRegistrationVO {
  id: string | number;
  activityId: string | number;
  activityTitle: string;
  userId: string | number;
  userName: string;
  studentNo: string;
  className: string;
  applyType: string;
  applyReason: string;
  registrationStatus: string;
  auditUserId: string | number;
  auditUserName: string;
  auditReason: string;
  auditTime: string;
  actualDuration: number;
  isParticipated: string;
  createTime: string;
}

export interface VolunteerRegistrationForm {
  id?: string | number;
  activityId: string | number;
  applyType: string;
  applyReason?: string;
  registrationStatus?: string;
  auditReason?: string;
  actualDuration?: number;
  isParticipated?: string;
}

export interface VolunteerRegistrationQuery extends PageQuery {
  activityId?: string | number;
  applyType?: string;
  registrationStatus?: string;
}

export interface VolunteerHoursVO {
  volunteerRequired: number | string; // 志愿时长要求（小时）
  volunteerCompleted: number | string; // 已完成志愿时长（小时）
}

export interface VolunteerFinishedRecordVO {
  activityTime: string; // 活动时间
  activityTitle: string; // 活动标题
  actualDuration: string | number; // 实际时长（小时）
}

