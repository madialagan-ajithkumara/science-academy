export interface SubjectDto {
  id: string;
  name: string;
  code: string;
  description?: string | null;
}

export interface SubjectFormValues {
  name: string;
  code: string;
  description?: string;
}

export interface ClassroomDto {
  id: string;
  name: string;
  stream?: string | null;
  capacity?: number | null;
}

export interface ClassroomFormValues {
  name: string;
  stream?: string;
  capacity?: number;
}

export interface TeacherDto {
  id: string;
  fullName: string;
  email: string;
  username?: string | null;
  phoneNumber?: string | null;
  status: string;
  nicNumber?: string | null;
  hireDate?: string | null;
  bio?: string | null;
  subjects: SubjectDto[];
  classrooms: ClassroomDto[];
  temporaryPassword?: string | null;
}

export interface TeacherFormValues {
  fullName: string;
  email: string;
  username?: string;
  phoneNumber?: string;
  nicNumber?: string;
  hireDate?: string;
  bio?: string;
  subjectIds: string[];
  classroomIds: string[];
}

export interface StudentDto {
  id: string;
  studentCode: string;
  fullName: string;
  email: string;
  username?: string | null;
  phoneNumber?: string | null;
  status: string;
  academicStatus: string;
  dateOfBirth?: string | null;
  gender?: string | null;
  address?: string | null;
  stream?: string | null;
  classroom?: ClassroomDto | null;
  admissionDate?: string | null;
  subjects: SubjectDto[];
  temporaryPassword?: string | null;
}

export interface StudentFormValues {
  fullName: string;
  email: string;
  username?: string;
  phoneNumber?: string;
  dateOfBirth?: string;
  gender?: string;
  address?: string;
  stream?: string;
  classroomId?: string;
  admissionDate?: string;
  subjectIds: string[];
}

export interface ParentDto {
  id: string;
  fullName: string;
  email: string;
  username?: string | null;
  phoneNumber?: string | null;
  status: string;
  children: { id: string; studentCode: string; fullName: string }[];
  temporaryPassword?: string | null;
}

export interface ParentFormValues {
  fullName: string;
  email: string;
  username?: string;
  phoneNumber?: string;
  studentIds: string[];
}
