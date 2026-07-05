export interface Showroom {
  id: string;
  name: string;
  region: string;
  address: string;
  phone?: string;
  imageUrl: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface Door {
  id: string;
  name: string;
  description: string;
  showroomId: string;
  imageUrl: string;
  tags: string[];
  featured: boolean;
  material: string;
  hardware: string;
  sku?: string;
  price?: string;
  category?: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface BrandConfig {
  companyName: string;
  logoUrl: string;
  primaryColor: string;
  accentColor: string;
  surfaceColor: string;
  contactPhone: string;
  contactEmail: string;
  contactAddress: string;
  updatedAt?: string;
}
