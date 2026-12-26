export interface ChildProfile {
  id: string;
  name: string;
  birthDate: string | null;
  avatar: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface ChildProfileRepository {
  create(profile: ChildProfile): Promise<void>;
  getCurrent(): Promise<ChildProfile | null>;
  update(profile: ChildProfile): Promise<void>;
  delete(id: string): Promise<void>;
}
