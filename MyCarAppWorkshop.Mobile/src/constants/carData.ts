export interface CarBrand {
  id: string;
  name: string;
  models: CarModel[];
}

export interface CarModel {
  id: string;
  name: string;
  brandId: string;
}

export const CAR_BRANDS: CarBrand[] = [
  {
    id: 'toyota',
    name: 'Toyota',
    models: [
      { id: 'camry', name: 'Camry', brandId: 'toyota' },
      { id: 'corolla', name: 'Corolla', brandId: 'toyota' },
      { id: 'rav4', name: 'RAV4', brandId: 'toyota' },
      { id: 'highlander', name: 'Highlander', brandId: 'toyota' },
      { id: 'tacoma', name: 'Tacoma', brandId: 'toyota' },
      { id: 'tundra', name: 'Tundra', brandId: 'toyota' },
      { id: 'prius', name: 'Prius', brandId: 'toyota' },
      { id: 'avalon', name: 'Avalon', brandId: 'toyota' },
    ]
  },
  {
    id: 'honda',
    name: 'Honda',
    models: [
      { id: 'civic', name: 'Civic', brandId: 'honda' },
      { id: 'accord', name: 'Accord', brandId: 'honda' },
      { id: 'cr-v', name: 'CR-V', brandId: 'honda' },
      { id: 'pilot', name: 'Pilot', brandId: 'honda' },
      { id: 'odyssey', name: 'Odyssey', brandId: 'honda' },
      { id: 'ridgeline', name: 'Ridgeline', brandId: 'honda' },
      { id: 'hr-v', name: 'HR-V', brandId: 'honda' },
      { id: 'passport', name: 'Passport', brandId: 'honda' },
    ]
  },
  {
    id: 'ford',
    name: 'Ford',
    models: [
      { id: 'f-150', name: 'F-150', brandId: 'ford' },
      { id: 'mustang', name: 'Mustang', brandId: 'ford' },
      { id: 'explorer', name: 'Explorer', brandId: 'ford' },
      { id: 'escape', name: 'Escape', brandId: 'ford' },
      { id: 'edge', name: 'Edge', brandId: 'ford' },
      { id: 'expedition', name: 'Expedition', brandId: 'ford' },
      { id: 'bronco', name: 'Bronco', brandId: 'ford' },
      { id: 'ranger', name: 'Ranger', brandId: 'ford' },
    ]
  },
  {
    id: 'chevrolet',
    name: 'Chevrolet',
    models: [
      { id: 'silverado', name: 'Silverado', brandId: 'chevrolet' },
      { id: 'camaro', name: 'Camaro', brandId: 'chevrolet' },
      { id: 'equinox', name: 'Equinox', brandId: 'chevrolet' },
      { id: 'tahoe', name: 'Tahoe', brandId: 'chevrolet' },
      { id: 'suburban', name: 'Suburban', brandId: 'chevrolet' },
      { id: 'traverse', name: 'Traverse', brandId: 'chevrolet' },
      { id: 'malibu', name: 'Malibu', brandId: 'chevrolet' },
      { id: 'colorado', name: 'Colorado', brandId: 'chevrolet' },
    ]
  },
  {
    id: 'bmw',
    name: 'BMW',
    models: [
      { id: '3-series', name: '3 Series', brandId: 'bmw' },
      { id: '5-series', name: '5 Series', brandId: 'bmw' },
      { id: 'x3', name: 'X3', brandId: 'bmw' },
      { id: 'x5', name: 'X5', brandId: 'bmw' },
      { id: 'x7', name: 'X7', brandId: 'bmw' },
      { id: '7-series', name: '7 Series', brandId: 'bmw' },
      { id: 'i3', name: 'i3', brandId: 'bmw' },
      { id: 'i8', name: 'i8', brandId: 'bmw' },
    ]
  },
  {
    id: 'mercedes-benz',
    name: 'Mercedes-Benz',
    models: [
      { id: 'c-class', name: 'C-Class', brandId: 'mercedes-benz' },
      { id: 'e-class', name: 'E-Class', brandId: 'mercedes-benz' },
      { id: 's-class', name: 'S-Class', brandId: 'mercedes-benz' },
      { id: 'gle', name: 'GLE', brandId: 'mercedes-benz' },
      { id: 'glc', name: 'GLC', brandId: 'mercedes-benz' },
      { id: 'gla', name: 'GLA', brandId: 'mercedes-benz' },
      { id: 'amg-gt', name: 'AMG GT', brandId: 'mercedes-benz' },
      { id: 'eqs', name: 'EQS', brandId: 'mercedes-benz' },
    ]
  },
  {
    id: 'audi',
    name: 'Audi',
    models: [
      { id: 'a3', name: 'A3', brandId: 'audi' },
      { id: 'a4', name: 'A4', brandId: 'audi' },
      { id: 'a6', name: 'A6', brandId: 'audi' },
      { id: 'q3', name: 'Q3', brandId: 'audi' },
      { id: 'q5', name: 'Q5', brandId: 'audi' },
      { id: 'q7', name: 'Q7', brandId: 'audi' },
      { id: 'rs6', name: 'RS6', brandId: 'audi' },
      { id: 'e-tron', name: 'e-tron', brandId: 'audi' },
    ]
  },
  {
    id: 'volkswagen',
    name: 'Volkswagen',
    models: [
      { id: 'golf', name: 'Golf', brandId: 'volkswagen' },
      { id: 'jetta', name: 'Jetta', brandId: 'volkswagen' },
      { id: 'passat', name: 'Passat', brandId: 'volkswagen' },
      { id: 'tiguan', name: 'Tiguan', brandId: 'volkswagen' },
      { id: 'atlas', name: 'Atlas', brandId: 'volkswagen' },
      { id: 'id4', name: 'ID.4', brandId: 'volkswagen' },
      { id: 'arteon', name: 'Arteon', brandId: 'volkswagen' },
      { id: 'taos', name: 'Taos', brandId: 'volkswagen' },
    ]
  },
  {
    id: 'hyundai',
    name: 'Hyundai',
    models: [
      { id: 'elantra', name: 'Elantra', brandId: 'hyundai' },
      { id: 'sonata', name: 'Sonata', brandId: 'hyundai' },
      { id: 'tucson', name: 'Tucson', brandId: 'hyundai' },
      { id: 'santa-fe', name: 'Santa Fe', brandId: 'hyundai' },
      { id: 'palisade', name: 'Palisade', brandId: 'hyundai' },
      { id: 'kona', name: 'Kona', brandId: 'hyundai' },
      { id: 'ioniq', name: 'Ioniq', brandId: 'hyundai' },
      { id: 'veloster', name: 'Veloster', brandId: 'hyundai' },
    ]
  },
  {
    id: 'kia',
    name: 'Kia',
    models: [
      { id: 'forte', name: 'Forte', brandId: 'kia' },
      { id: 'k5', name: 'K5', brandId: 'kia' },
      { id: 'sportage', name: 'Sportage', brandId: 'kia' },
      { id: 'sorento', name: 'Sorento', brandId: 'kia' },
      { id: 'telluride', name: 'Telluride', brandId: 'kia' },
      { id: 'soul', name: 'Soul', brandId: 'kia' },
      { id: 'niro', name: 'Niro', brandId: 'kia' },
      { id: 'stinger', name: 'Stinger', brandId: 'kia' },
    ]
  }
];

export const getBrands = (): CarBrand[] => {
  return CAR_BRANDS;
};

export const getModelsByBrand = (brandId: string): CarModel[] => {
  const brand = CAR_BRANDS.find(b => b.id === brandId);
  return brand ? brand.models : [];
};

export const getBrandById = (brandId: string): CarBrand | undefined => {
  return CAR_BRANDS.find(b => b.id === brandId);
};

export const getModelById = (modelId: string): CarModel | undefined => {
  for (const brand of CAR_BRANDS) {
    const model = brand.models.find(m => m.id === modelId);
    if (model) return model;
  }
  return undefined;
}; 