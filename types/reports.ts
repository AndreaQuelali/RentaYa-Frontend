export interface PropertyStats {
  totalProperties: number;
  availableCount: number;
  rentedCount: number;
  anticreticoCount: number;
  estimatedIncome: number;
  averageRating: number | null;
  totalReviews: number;
}

export interface ReportProperty {
  id: string;
  ownerId: string;
  title: string;
  description: string;
  address: string;
  city: string;
  areaM2: string;
  price: string;
  latitude: string | null;
  longitude: string | null;
  operationType?: string | { id: string; name: string } | null;
  propertyType?: { id: string; name: string } | null;
  province?: { id: string; name: string } | null;
  averageRating?: number | null;
  status: string;
  createdAt: string;
  updatedAt: string;
}

export interface ReportUser {
  id: string;
  email: string;
  fullName: string;
  profilePhoto: string | null;
}

export interface ReportItem {
  id: string;
  userId: string;
  propertyId: string;
  interestId?: string;
  type: string;
  status: string;
  totalPrice: string;
  startDate: string;
  finishDate: string;
  uploadedAt: string;
  parameters: unknown;
  fileUrl: string | null;
  createdAt: string;
  property: ReportProperty;
  user: ReportUser;
}

export interface ReportFilters {
  propertyType: string[];
  operationType: string[];
  province: string[];
}

export type ReportFilterKey = keyof ReportFilters;
