export type VehicleCategory = 'Car' | 'Motorcycle';

export const OTHER_BRAND_ID = '__other_brand__';
export const OTHER_MODEL_ID = '__other_model__';

const vehicleModels: Record<VehicleCategory, Record<string, string[]>> = {
  Car: {
    Toyota: ['Hilux', 'Corolla', 'Yaris', 'Etios', 'SW4', 'Corolla Cross', 'RAV4', 'Camry', 'Prius', 'Land Cruiser'],
    Volkswagen: ['Gol', 'Amarok', 'Polo', 'T-Cross', 'Taos', 'Nivus', 'Suran', 'Vento', 'Tiguan', 'Up!'],
    Ford: ['Ranger', 'EcoSport', 'Ka', 'Fiesta', 'Focus', 'Territory', 'F-150', 'Maverick', 'Kuga', 'Mondeo'],
    Chevrolet: ['Corsa', 'Classic', 'Onix', 'Cruze', 'Tracker', 'S10', 'Agile', 'Spin', 'Prisma', 'Captiva'],
    Fiat: ['Cronos', 'Palio', 'Uno', 'Siena', 'Toro', 'Strada', 'Argo', 'Mobi', 'Pulse', '500'],
    Renault: ['Sandero', 'Logan', 'Clio', 'Kangoo', 'Duster', 'Kwid', 'Oroch', 'Megane', 'Fluence', 'Symbol'],
    Peugeot: ['208', '206', '207', '308', '408', '2008', 'Partner', '307', '405', '3008'],
    'Citroën': ['C3', 'C4', 'Berlingo', 'C4 Lounge', 'C4 Cactus', 'Xsara', 'C5', 'C3 Aircross', 'C4 Picasso', 'C-Elysée'],
    Nissan: ['Frontier', 'Kicks', 'Versa', 'March', 'Sentra', 'Tiida', 'X-Trail', 'Note', 'Murano', 'Terrano'],
    Jeep: ['Renegade', 'Compass', 'Wrangler', 'Cherokee', 'Grand Cherokee', 'Commander', 'Gladiator', 'Patriot'],
    Honda: ['Civic', 'City', 'Fit', 'HR-V', 'CR-V', 'Accord', 'WR-V', 'Prelude', 'Pilot', 'Odyssey'],
    Hyundai: ['Tucson', 'Santa Fe', 'Creta', 'HB20', 'i10', 'i30', 'Accent', 'Elantra', 'Kona', 'H-1'],
    Kia: ['Sportage', 'Picanto', 'Rio', 'Cerato', 'Sorento', 'Carnival', 'Seltos', 'Soul', 'K2500'],
    Dodge: ['Journey', 'Neon', 'Caliber', 'Dakota', 'Durango', 'Caravan', 'Ram 1500', 'Ram 2500', 'Charger', 'Challenger'],
    Mitsubishi: ['L200', 'Montero', 'ASX', 'Outlander', 'Lancer', 'Eclipse Cross', 'Pajero Sport', 'Nativa', 'Colt', 'Mirage'],
    Suzuki: ['Fun', 'Swift', 'Vitara', 'Grand Vitara', 'Jimny', 'Baleno', 'S-Cross', 'Samurai', 'Alto'],
    Subaru: ['Forester', 'Impreza', 'XV / Crosstrek', 'Outback', 'WRX', 'Legacy', 'BRZ', 'Tribeca'],
    BYD: ['Dolphin Mini', 'Dolphin', 'Yuan Pro', 'Song Pro', 'Shark', 'Seal'],
    Chery: ['QQ', 'Tiggo 2', 'Tiggo 3', 'Tiggo 4', 'Tiggo 5', 'Tiggo 7', 'Tiggo 8', 'Arrizo 5', 'Arrizo 6', 'Tiggo 8 Pro'],
    BAIC: ['X25', 'X35', 'X55', 'X65', 'BJ40', 'D20', 'U5 Plus'],
    Jetour: ['X50', 'X70', 'X70 Plus', 'Dashing', 'T2'],
    GWM: ['Poer', 'Wingle 5', 'Wingle 6', 'Cannon', 'Tank 300', 'ORA 03'],
    Haval: ['H1', 'H2', 'H6', 'H6 HEV', 'Jolion', 'H9'],
    MG: ['MG3', 'MG4', 'MG5', 'ZS', 'HS'],
    'Lynk & Co': ['01', '02'],
    Leapmotor: ['T03', 'C10'],
    'Mercedes-Benz': ['A-Class', 'C-Class', 'E-Class', 'GLA', 'GLC', 'GLE', 'Sprinter', 'Vito', 'CLA', 'GLB'],
    BMW: ['1 Series', '2 Series', '3 Series', '5 Series', 'X1', 'X3', 'X5', 'X6', 'X7', 'iX'],
    Audi: ['A1', 'A3', 'A4', 'A5', 'A6', 'Q2', 'Q3', 'Q5', 'Q7', 'Q8'],
    Volvo: ['XC40', 'XC60', 'XC90', 'S40', 'S60', 'S90', 'V40', 'V60', 'V90', 'C40'],
    Porsche: ['911', 'Cayenne', 'Macan', 'Panamera', 'Taycan', '718 Cayman', '718 Boxster'],
    'Land Rover': ['Defender', 'Discovery', 'Discovery Sport', 'Range Rover', 'Range Rover Sport', 'Range Rover Evoque', 'Range Rover Velar', 'Freelander'],
    'Alfa Romeo': ['147', '156', '159', 'Giulietta', 'MiTo', 'Giulia', 'Stelvio', 'Brera'],
    DS: ['DS 3', 'DS 3 Crossback', 'DS 4', 'DS 5', 'DS 7'],
    MINI: ['Cooper', 'One', 'Clubman', 'Countryman', 'Paceman', 'Coupe', 'Roadster', 'Convertible'],
  },
  Motorcycle: {
    Motomel: ['Blitz 110', 'Skua 150', 'S2 150', 'Sirius 190', 'Max 110', 'CX 150', 'Strato 150', 'X3M 250', 'C110', 'VX 150'],
    Gilera: ['Smash 110', 'VC 150', 'Sahel 150', 'AC1 150', 'VC 200R', 'SMX 200', 'SMX 400', 'YL 150', 'FX 250', 'Futura 110'],
    Zanella: ['ZB 110', 'ZR 150', 'RX 150', 'ZR 200', 'Styler 150', 'Exclusive 150', 'Patagonian Eagle 150', 'Ceccato 150', 'Sapucai 150', 'Cruiser X1 150'],
    Corven: ['Energy 110', 'Hunter 150', 'Triax 150', 'Triax 250', 'Mirage 110', 'Expert 150', 'Touring 250', 'Energy 125', 'DX 70', 'Milano 150'],
    Mondial: ['LD 110', 'TD 150', 'HD 250', 'DAX 70', 'MD 150', 'RD 150', 'MAX 110', 'HD 254', 'RD 200K', 'W150'],
    Honda: ['Wave 110', 'GLH 150', 'XR 150L', 'XR 190L', 'XR 250 Tornado', 'CB125F Twister', 'CB300F Twister', 'CB190R', 'CB500X', 'Transalp'],
    Yamaha: ['FZ-S FI', 'YBR 125', 'XTZ 125', 'XTZ 250', 'FZ 25', 'MT-03', 'MT-07', 'R3', 'XMAX 300', 'Ténéré 700'],
    Kawasaki: ['Ninja 300', 'Ninja 400', 'Ninja 650', 'Z400', 'Z650', 'Versys-X 300', 'Versys 650', 'KLR 650', 'Vulcan S', 'Z900'],
    Suzuki: ['GN 125', 'AX 100', 'EN 125', 'Gixxer 150', 'GSX-R 150', 'V-Strom 250', 'V-Strom 650', 'DR 650', 'GSX-S 750', 'Hayabusa'],
    Bajaj: ['Rouser NS 125', 'Rouser NS 160', 'Rouser NS 200', 'Rouser RS 200', 'Dominar 250', 'Dominar 400', 'Avenger 220', 'Boxer 150', 'Discover 125', 'Pulsar N250'],
    'Royal Enfield': ['Hunter 350', 'Meteor 350', 'Classic 350', 'Himalayan 450', 'Himalayan 411', 'Scram 411', 'Interceptor 650', 'Continental GT 650', 'Super Meteor 650', 'Shotgun 650'],
    CFMOTO: ['300NK', '450NK', '650NK', '800NK', '450SR', '650MT', '700MT', '800MT', '450MT', '700CL-X'],
    Voge: ['300AC', '300DS', '300R', '500DS', '525DSX', '525R', '650DS', '650R', '800DS Rally', '900DSX'],
    Benelli: ['TNT 15', 'TNT 25', 'TNT 300', 'TRK 251', 'TRK 502', 'TRK 702', 'Leoncino 250', 'Leoncino 500', 'Leoncino 800', 'Imperiale 400'],
    Zontes: ['125 U', '155 U', '310 T', '310 X', '310 R', '350 T', '350 X', '350 R', '350 GK', '703 F'],
    Kove: ['250R', '321R', '450 Rally', '450 Enduro', '450RR', '510X', '650X', '800X Pro', '800X Rally', '800X Touring'],
    KTM: ['200 Duke', '250 Duke', '390 Duke', '790 Duke', '890 Duke', '1290 Super Duke R', 'RC 200', '390 Adventure', '790 Adventure', '350 EXC-F'],
    'BMW Motorrad': ['G 310 R', 'G 310 GS', 'F 750 GS', 'F 850 GS', 'F 900 GS', 'F 900 R', 'R 1250 GS', 'R 1300 GS', 'S 1000 RR', 'R 18'],
    Triumph: ['Speed 400', 'Scrambler 400 X', 'Trident 660', 'Street Triple', 'Tiger 900', 'Tiger 1200', 'Bonneville T100', 'Bonneville T120', 'Speed Twin 900', 'Rocket 3'],
    Ducati: ['Scrambler Icon', 'Monster', 'Multistrada V2', 'Multistrada V4', 'Panigale V2', 'Panigale V4', 'Diavel', 'DesertX', 'Streetfighter V2', 'Hypermotard 698'],
    'Harley-Davidson': ['Sportster S', 'Nightster', 'Iron 883', 'Forty-Eight', 'Fat Boy', 'Street Bob', 'Road King', 'Street Glide', 'Road Glide', 'Pan America'],
  },
};

export const getVehicleBrands = (vehicleType: VehicleCategory): string[] =>
  Object.keys(vehicleModels[vehicleType]);

export const getVehicleModels = (vehicleType: VehicleCategory, brand: string): string[] =>
  vehicleModels[vehicleType][brand] ?? [];
