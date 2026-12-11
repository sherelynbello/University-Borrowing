export type MemberRole = "Student" | "Faculty" | "Staff";

export const MEMBER_ROLES: MemberRole[] = ["Student", "Faculty", "Staff"];

export interface StudentAccount {
  fullName: string;
  lastName: string;
  firstName: string;
  middleName?: string;
  middleInitial: string;
  extension: string;
  sex: string;
  birthdate?: string;
  contactNumber: string;
  memberRole?: MemberRole;
  memberId?: string;
  course?: string;
  profileCompleted: boolean;
  email: string;
  password: string;
  avatarUrl?: string;
  idCardUrl?: string;
  idVerified?: boolean;
  deactivated?: boolean;
  deactivationReasons?: string[];
  deactivationNote?: string;
  createdAt: string;
}

export interface PendingSignupRecord {
  email: string;
  lastName: string;
  firstName: string;
  middleInitial: string;
  extension: string;
  sex: string;
  birthdate?: string;
  contactNumber: string;
  password: string;
  code: string;
  expiresAt: number;
}

export interface PasswordResetRecord {
  email: string;
  code: string;
  expiresAt: number;
}

export const EQUIPMENT_CATEGORIES = [
  "Science Lab",
  "Sports Room",
  "Media Studio",
  "DRRM",
  "Maintenance Room",
  "Campus Facilities",
] as const;

export type EquipmentCondition =
  | "Good"
  | "Under Maintenance"
  | "Needs Repair";

export interface EquipmentItem {
  id: string;
  numericId: number;
  name: string;
  brandModel: string;
  serialCode: string;
  category: string;
  storageLocation: string;
  condition: EquipmentCondition;
  totalUnits: number;
  availableUnits: number;
  imageUrl?: string;
}

export type RequestType = "Borrow" | "Reserve" | "Request";
export type RequestStatus = "Pending" | "Approved" | "Declined" | "Returned";

export interface EquipmentRequestItem {
  id: string;
  requestCode: string;
  borrowerName: string;
  email: string;
  equipmentId: string;
  equipmentName: string;
  category: string;
  storageLocation: string;
  type: RequestType;
  status: RequestStatus;
  reason?: string;
  letterFileName?: string;
  letterFileUrl?: string;
  signedLetterFileName?: string;
  signedLetterFileUrl?: string;
  adminSignatureUrl?: string;
  approvedBy?: string;
  approvedAt?: string;
  startDate: string;
  dueDate: string;
  pickupTime?: string;
  dueTime?: string;
  createdAt: string;
}

export interface AdminAccount {
  id: string;
  fullName: string;
  email: string;
  password: string;
  department: string;
  adminId: string;
  contactNumber: string;
  roleTitle: string;
  createdAt: string;
}

export const ADMIN_DEPARTMENTS = [
  "Equipment Control Office",
  "Science Lab",
  "Sports Room",
  "Media Studio",
  "DRRM",
  "Maintenance Room",
  "Campus Facilities",
] as const;

export const ADMIN_INVITE_CODE = "JDJS-ADMIN-2026";

export type AccountRequestAction = "deactivate" | "delete";
export type AccountRequestStatus = "Pending" | "Approved" | "Declined";

export interface AccountActionRequest {
  id: string;
  requestCode: string;
  email: string;
  fullName: string;
  memberRole?: MemberRole;
  memberId?: string;
  action: AccountRequestAction;
  reasons: string[];
  reasonNote?: string;
  status: AccountRequestStatus;
  createdAt: string;
}

export type AuditLogCategory = "Borrow" | "Inventory" | "Account" | "Auth";

export interface AuditLogEntry {
  id: string;
  timestamp: string;
  actorName: string;
  actorEmail: string;
  actorRole: "Admin" | "Member" | "System";
  category: AuditLogCategory;
  action: string;
  target: string;
  details?: string;
}

interface EquipmentState {
  schemaVersion: number;
  students: Map<string, StudentAccount>;
  admins: Map<string, AdminAccount>;
  pendingSignups: Map<string, PendingSignupRecord>;
  passwordResets: Map<string, PasswordResetRecord>;
  equipment: Map<string, EquipmentItem>;
  requests: Map<string, EquipmentRequestItem>;
  accountRequests: Map<string, AccountActionRequest>;
  auditLogs: AuditLogEntry[];
  nextRequestNumber: number;
}

const CURRENT_SCHEMA_VERSION = 23;

const globalEquipment = globalThis as typeof globalThis & {
  __jdjsEquipmentState?: EquipmentState;
};

const SEED_EQUIPMENT: Omit<EquipmentItem, "id">[] = [
  // 1. Science Lab (simple, everyday lab equipment)
  {
    numericId: 11,
    name: "Microscope",
    brandModel: "Olympus CX23 Binocular",
    serialCode: "SL-201",
    category: "Science Lab",
    storageLocation: "Science Lab · Optics Cabinet S1",
    condition: "Good",
    totalUnits: 12,
    availableUnits: 10,
  },
  {
    numericId: 14,
    name: "Beaker & Flask Set",
    brandModel: "Pyrex Glassware Set",
    serialCode: "SL-204",
    category: "Science Lab",
    storageLocation: "Science Lab · Glassware Shelf S2",
    condition: "Good",
    totalUnits: 15,
    availableUnits: 13,
  },
  {
    numericId: 19,
    name: "Safety Goggles",
    brandModel: "3M Anti-Fog Lab Goggles",
    serialCode: "SL-209",
    category: "Science Lab",
    storageLocation: "Science Lab · Safety Locker S4",
    condition: "Good",
    totalUnits: 25,
    availableUnits: 20,
  },
  {
    numericId: 20,
    name: "Anatomy Model",
    brandModel: "Human Torso Classroom Model",
    serialCode: "SL-210",
    category: "Science Lab",
    storageLocation: "Science Lab · Biology Display S4",
    condition: "Good",
    totalUnits: 3,
    availableUnits: 3,
  },
  {
    numericId: 84,
    name: "Solar System",
    brandModel: "Manual Planetary Orrery Model",
    serialCode: "SL-211",
    category: "Science Lab",
    storageLocation: "Science Lab · Astronomy Shelf S1",
    condition: "Good",
    totalUnits: 3,
    availableUnits: 3,
  },
  {
    numericId: 85,
    name: "Lab Gown",
    brandModel: "Protective Laboratory Gown",
    serialCode: "SL-212",
    category: "Science Lab",
    storageLocation: "Science Lab · Safety Locker S4",
    condition: "Good",
    totalUnits: 20,
    availableUnits: 18,
  },

  // 3. Sports Room (21–29, 57–64)
  {
    numericId: 29,
    name: "Scoreboard",
    brandModel: "Portable Whiteboard Scoreboard",
    serialCode: "SR-301",
    category: "Sports Room",
    storageLocation: "Sports Room · Coach Desk S1",
    condition: "Good",
    totalUnits: 3,
    availableUnits: 3,
  },
  {
    numericId: 22,
    name: "Volleyball",
    brandModel: "Mikasa Official Volleyball",
    serialCode: "SR-302",
    category: "Sports Room",
    storageLocation: "Sports Room · Ball Cage S1",
    condition: "Good",
    totalUnits: 6,
    availableUnits: 5,
  },
  {
    numericId: 21,
    name: "Basketball",
    brandModel: "Molten Official Size 7",
    serialCode: "SR-303",
    category: "Sports Room",
    storageLocation: "Sports Room · Ball Cage S1",
    condition: "Good",
    totalUnits: 12,
    availableUnits: 9,
  },
  {
    numericId: 25,
    name: "Soccer Ball",
    brandModel: "Adidas Official Size 5",
    serialCode: "SR-304",
    category: "Sports Room",
    storageLocation: "Sports Room · Ball Cage S1",
    condition: "Good",
    totalUnits: 8,
    availableUnits: 7,
  },
  {
    numericId: 24,
    name: "Table Tennis",
    brandModel: "Butterfly Paddles + Balls",
    serialCode: "SR-305",
    category: "Sports Room",
    storageLocation: "Sports Room · Racket Locker S2",
    condition: "Good",
    totalUnits: 8,
    availableUnits: 6,
  },
  {
    numericId: 23,
    name: "Badminton",
    brandModel: "Yonex Rackets + Shuttlecocks",
    serialCode: "SR-306",
    category: "Sports Room",
    storageLocation: "Sports Room · Racket Locker S2",
    condition: "Good",
    totalUnits: 14,
    availableUnits: 11,
  },
  {
    numericId: 57,
    name: "Volleyball Net",
    brandModel: "Official Tension Volleyball Net",
    serialCode: "SR-307",
    category: "Sports Room",
    storageLocation: "Sports Room · Net Rack S2",
    condition: "Good",
    totalUnits: 4,
    availableUnits: 4,
  },
  {
    numericId: 58,
    name: "Badminton Net",
    brandModel: "Standard Court Badminton Net",
    serialCode: "SR-308",
    category: "Sports Room",
    storageLocation: "Sports Room · Net Rack S2",
    condition: "Good",
    totalUnits: 6,
    availableUnits: 5,
  },
  {
    numericId: 26,
    name: "Yoga Mat",
    brandModel: "Non-Slip Exercise Mat",
    serialCode: "SR-309",
    category: "Sports Room",
    storageLocation: "Sports Room · Mat Stack S3",
    condition: "Good",
    totalUnits: 16,
    availableUnits: 14,
  },
  {
    numericId: 27,
    name: "Training Cones",
    brandModel: "Agility Cones Set",
    serialCode: "SR-310",
    category: "Sports Room",
    storageLocation: "Sports Room · Field Gear Bin S3",
    condition: "Good",
    totalUnits: 6,
    availableUnits: 5,
  },
  {
    numericId: 28,
    name: "Stopwatch",
    brandModel: "Casio Digital Stopwatch",
    serialCode: "SR-311",
    category: "Sports Room",
    storageLocation: "Sports Room · Coach Desk S1",
    condition: "Good",
    totalUnits: 10,
    availableUnits: 8,
  },
  {
    numericId: 59,
    name: "Chessboard",
    brandModel: "Wooden Chessboard & Pieces",
    serialCode: "SR-312",
    category: "Sports Room",
    storageLocation: "Sports Room · Board Games Shelf S4",
    condition: "Good",
    totalUnits: 10,
    availableUnits: 9,
  },
  {
    numericId: 60,
    name: "Chess Timer",
    brandModel: "DGT Digital Chess Clock",
    serialCode: "SR-313",
    category: "Sports Room",
    storageLocation: "Sports Room · Board Games Shelf S4",
    condition: "Good",
    totalUnits: 8,
    availableUnits: 7,
  },
  {
    numericId: 61,
    name: "Scrabble",
    brandModel: "Classic Scrabble Board Game",
    serialCode: "SR-314",
    category: "Sports Room",
    storageLocation: "Sports Room · Board Games Shelf S4",
    condition: "Good",
    totalUnits: 8,
    availableUnits: 7,
  },
  {
    numericId: 62,
    name: "Jenga",
    brandModel: "Classic Wooden Block Tower",
    serialCode: "SR-315",
    category: "Sports Room",
    storageLocation: "Sports Room · Board Games Shelf S4",
    condition: "Good",
    totalUnits: 8,
    availableUnits: 8,
  },
  {
    numericId: 63,
    name: "Jumping Ropes",
    brandModel: "Adjustable Speed Jump Rope",
    serialCode: "SR-316",
    category: "Sports Room",
    storageLocation: "Sports Room · Field Gear Bin S3",
    condition: "Good",
    totalUnits: 15,
    availableUnits: 13,
  },
  {
    numericId: 64,
    name: "Hula Hoops",
    brandModel: "Lightweight Fitness Hoop",
    serialCode: "SR-317",
    category: "Sports Room",
    storageLocation: "Sports Room · Field Gear Bin S3",
    condition: "Good",
    totalUnits: 12,
    availableUnits: 10,
  },
  {
    numericId: 65,
    name: "Frisbee",
    brandModel: "Ultimate Sport Flying Disc",
    serialCode: "SR-318",
    category: "Sports Room",
    storageLocation: "Sports Room · Field Gear Bin S3",
    condition: "Good",
    totalUnits: 10,
    availableUnits: 9,
  },

  // 4. Media Studio (30–38)
  {
    numericId: 30,
    name: "Camera",
    brandModel: "Canon EOS 1500D DSLR",
    serialCode: "MS-401",
    category: "Media Studio",
    storageLocation: "Media Studio · Dry Cabinet M1",
    condition: "Good",
    totalUnits: 5,
    availableUnits: 4,
  },
  {
    numericId: 31,
    name: "Camera Tripod",
    brandModel: "Manfrotto Aluminum Tripod",
    serialCode: "MS-402",
    category: "Media Studio",
    storageLocation: "Media Studio · Grip Rack M1",
    condition: "Good",
    totalUnits: 6,
    availableUnits: 5,
  },
  {
    numericId: 32,
    name: "Camera Gimbal",
    brandModel: "DJI RS 3 Mini Stabilizer",
    serialCode: "MS-403",
    category: "Media Studio",
    storageLocation: "Media Studio · Dry Cabinet M1",
    condition: "Good",
    totalUnits: 4,
    availableUnits: 3,
  },
  {
    numericId: 33,
    name: "Wireless Microphone",
    brandModel: "Rode Wireless GO II",
    serialCode: "MS-404",
    category: "Media Studio",
    storageLocation: "Media Studio · Audio Drawer M2",
    condition: "Good",
    totalUnits: 6,
    availableUnits: 5,
  },
  {
    numericId: 36,
    name: "Projector",
    brandModel: "Epson Classroom Projector",
    serialCode: "MS-407",
    category: "Media Studio",
    storageLocation: "Media Studio · AV Shelf M3",
    condition: "Good",
    totalUnits: 8,
    availableUnits: 6,
  },
  {
    numericId: 37,
    name: "Projector Screen",
    brandModel: "100-Inch Tripod Screen",
    serialCode: "MS-408",
    category: "Media Studio",
    storageLocation: "Media Studio · AV Shelf M3",
    condition: "Good",
    totalUnits: 5,
    availableUnits: 4,
  },
  {
    numericId: 38,
    name: "Video Switcher",
    brandModel: "Blackmagic ATEM Mini Pro",
    serialCode: "MS-409",
    category: "Media Studio",
    storageLocation: "Media Studio · Control Desk M2",
    condition: "Good",
    totalUnits: 3,
    availableUnits: 3,
  },
  {
    numericId: 67,
    name: "Speaker",
    brandModel: "Studio Monitor Speaker Pair",
    serialCode: "MS-410",
    category: "Media Studio",
    storageLocation: "Media Studio · Audio Shelf M2",
    condition: "Good",
    totalUnits: 6,
    availableUnits: 5,
  },
  {
    numericId: 68,
    name: "Microphone",
    brandModel: "Handheld Dynamic Microphone",
    serialCode: "MS-411",
    category: "Media Studio",
    storageLocation: "Media Studio · Audio Drawer M2",
    condition: "Good",
    totalUnits: 10,
    availableUnits: 8,
  },
  {
    numericId: 69,
    name: "HDMI Cable",
    brandModel: "Braided High-Speed HDMI Cable",
    serialCode: "MS-412",
    category: "Media Studio",
    storageLocation: "Media Studio · Cable Bin M3",
    condition: "Good",
    totalUnits: 20,
    availableUnits: 18,
  },

  // 5. DRRM (39–47)
  {
    numericId: 39,
    name: "First Aid Kit",
    brandModel: "Emergency Responder Medical Bag",
    serialCode: "DR-501",
    category: "DRRM",
    storageLocation: "DRRM · Readiness Locker D1",
    condition: "Good",
    totalUnits: 8,
    availableUnits: 7,
  },
  {
    numericId: 40,
    name: "Spineboard",
    brandModel: "Ferno Emergency Spineboard",
    serialCode: "DR-502",
    category: "DRRM",
    storageLocation: "DRRM · Rescue Bay D1",
    condition: "Good",
    totalUnits: 4,
    availableUnits: 4,
  },
  {
    numericId: 41,
    name: "Stretcher",
    brandModel: "Folding Aluminum Stretcher",
    serialCode: "DR-503",
    category: "DRRM",
    storageLocation: "DRRM · Rescue Bay D1",
    condition: "Good",
    totalUnits: 4,
    availableUnits: 4,
  },
  {
    numericId: 42,
    name: "AED Kit",
    brandModel: "AED Trainer + CPR Manikin",
    serialCode: "DR-504",
    category: "DRRM",
    storageLocation: "DRRM · Medical Cabinet D1",
    condition: "Good",
    totalUnits: 4,
    availableUnits: 3,
  },
  {
    numericId: 43,
    name: "Megaphone",
    brandModel: "TOA 25W Shoulder Megaphone",
    serialCode: "DR-505",
    category: "DRRM",
    storageLocation: "DRRM · Comms Shelf D2",
    condition: "Good",
    totalUnits: 6,
    availableUnits: 5,
  },
  {
    numericId: 44,
    name: "Two-Way Radio",
    brandModel: "Motorola Handheld Radio Pair",
    serialCode: "DR-506",
    category: "DRRM",
    storageLocation: "DRRM · Comms Shelf D2",
    condition: "Good",
    totalUnits: 10,
    availableUnits: 8,
  },
  {
    numericId: 45,
    name: "Safety Hard Hat",
    brandModel: "3M Helmet + Reflective Vest",
    serialCode: "DR-507",
    category: "DRRM",
    storageLocation: "DRRM · PPE Rack D2",
    condition: "Good",
    totalUnits: 20,
    availableUnits: 18,
  },
  {
    numericId: 46,
    name: "Flashlight",
    brandModel: "Fenix Rechargeable Searchlight",
    serialCode: "DR-508",
    category: "DRRM",
    storageLocation: "DRRM · Gear Shelf D3",
    condition: "Good",
    totalUnits: 8,
    availableUnits: 7,
  },
  {
    numericId: 47,
    name: "Rescue Rope",
    brandModel: "Petzl 30m Rope + Carabiners",
    serialCode: "DR-509",
    category: "DRRM",
    storageLocation: "DRRM · Rescue Bay D3",
    condition: "Good",
    totalUnits: 4,
    availableUnits: 4,
  },
  {
    numericId: 66,
    name: "Emergency Whistle",
    brandModel: "High-Decibel Aluminum Whistle",
    serialCode: "DR-510",
    category: "DRRM",
    storageLocation: "DRRM · Readiness Locker D1",
    condition: "Good",
    totalUnits: 25,
    availableUnits: 22,
  },
  {
    numericId: 83,
    name: "Wheelchair",
    brandModel: "Folding Steel Medical Wheelchair",
    serialCode: "DR-511",
    category: "DRRM",
    storageLocation: "DRRM · Rescue Bay D1",
    condition: "Good",
    totalUnits: 4,
    availableUnits: 4,
  },

  // 5. Maintenance Room (70, 71, 73, 75, 76)
  {
    numericId: 70,
    name: "Chairs",
    brandModel: "Stackable Monoblock Chairs",
    serialCode: "MT-701",
    category: "Maintenance Room",
    storageLocation: "Maintenance Room · Storage Hallway G1",
    condition: "Good",
    totalUnits: 60,
    availableUnits: 50,
  },
  {
    numericId: 71,
    name: "Tables",
    brandModel: "Folding Rectangular Tables",
    serialCode: "MT-702",
    category: "Maintenance Room",
    storageLocation: "Maintenance Room · Storage Hallway G1",
    condition: "Good",
    totalUnits: 20,
    availableUnits: 16,
  },
  {
    numericId: 73,
    name: "Extension Cord",
    brandModel: "Heavy-Duty 15m Power Extension",
    serialCode: "MT-703",
    category: "Maintenance Room",
    storageLocation: "Maintenance Room · Electrical Bin G2",
    condition: "Good",
    totalUnits: 15,
    availableUnits: 12,
  },
  {
    numericId: 75,
    name: "Toolbox",
    brandModel: "General Maintenance Tool Kit",
    serialCode: "MT-704",
    category: "Maintenance Room",
    storageLocation: "Maintenance Room · Tool Locker G3",
    condition: "Good",
    totalUnits: 6,
    availableUnits: 5,
  },
  {
    numericId: 76,
    name: "Electric Fan",
    brandModel: "Industrial Stand Fan",
    serialCode: "MT-705",
    category: "Maintenance Room",
    storageLocation: "Maintenance Room · Storage Hallway G1",
    condition: "Good",
    totalUnits: 10,
    availableUnits: 8,
  },
  {
    numericId: 72,
    name: "Ladder",
    brandModel: "Aluminum Folding Step Ladder",
    serialCode: "MT-706",
    category: "Maintenance Room",
    storageLocation: "Maintenance Room · Utility Bay G2",
    condition: "Good",
    totalUnits: 6,
    availableUnits: 5,
  },

  // 6. Campus Facilities & Venues (78–82)
  {
    numericId: 78,
    name: "Campus Field",
    brandModel: "JDJS University Open Sports Field",
    serialCode: "CF-801",
    category: "Campus Facilities",
    storageLocation: "Sports Complex · Main Grounds",
    condition: "Good",
    totalUnits: 1,
    availableUnits: 1,
  },
  {
    numericId: 79,
    name: "Audio Visual Room",
    brandModel: "AVR Multimedia Theater (80 Seats)",
    serialCode: "CF-802",
    category: "Campus Facilities",
    storageLocation: "Main Academic Building · 2nd Floor",
    condition: "Good",
    totalUnits: 1,
    availableUnits: 1,
  },
  {
    numericId: 80,
    name: "Function Hall",
    brandModel: "JDJS Grand Function Hall (200 Seats)",
    serialCode: "CF-803",
    category: "Campus Facilities",
    storageLocation: "Student Center · 3rd Floor",
    condition: "Good",
    totalUnits: 1,
    availableUnits: 1,
  },
  {
    numericId: 81,
    name: "Dining Hall",
    brandModel: "University Banquet & Dining Hall",
    serialCode: "CF-804",
    category: "Campus Facilities",
    storageLocation: "Campus Commons · Ground Floor",
    condition: "Good",
    totalUnits: 1,
    availableUnits: 1,
  },
  {
    numericId: 82,
    name: "Dance Room",
    brandModel: "Mirrored Dance & Rehearsal Studio",
    serialCode: "CF-805",
    category: "Campus Facilities",
    storageLocation: "Cultural & PE Wing · 2nd Floor",
    condition: "Good",
    totalUnits: 1,
    availableUnits: 1,
  },
  {
    numericId: 83,
    name: "Campus Gymnasium",
    brandModel: "Main Indoor University Gymnasium",
    serialCode: "CF-806",
    category: "Campus Facilities",
    storageLocation: "Sports Complex · Main Arena",
    condition: "Good",
    totalUnits: 1,
    availableUnits: 1,
  },
];

const SEED_REQUESTS: EquipmentRequestItem[] = [
  {
    id: "req-1001",
    requestCode: "REQ-1001",
    borrowerName: "Alex Rivera",
    email: "alex.rivera@jdjs.edu",
    equipmentId: "eq-36",
    equipmentName: "Epson EB-X51 Classroom & Event Projector",
    category: "Media Studio",
    storageLocation: "Media Studio · AV Shelf M3",
    type: "Borrow",
    status: "Pending",
    reason: "Classroom presentation for IT Capstone defense.",
    startDate: "2026-10-05",
    dueDate: "2026-10-06",
    createdAt: "2026-10-04T08:00:00.000Z",
  },
  {
    id: "req-1002",
    requestCode: "REQ-1002",
    borrowerName: "Alex Rivera",
    email: "alex.rivera@jdjs.edu",
    equipmentId: "eq-67",
    equipmentName: "Speaker",
    category: "Media Studio",
    storageLocation: "Media Studio · Audio Shelf M2",
    type: "Reserve",
    status: "Pending",
    reason: "Student council general assembly sound system.",
    startDate: "2026-10-07",
    dueDate: "2026-10-07",
    pickupTime: "09:00",
    dueTime: "16:00",
    createdAt: "2026-10-04T09:30:00.000Z",
  },
];

function createSeedEquipmentMap(): Map<string, EquipmentItem> {
  const equipment = new Map<string, EquipmentItem>();
  for (const item of SEED_EQUIPMENT) {
    const id = `eq-${item.numericId}`;
    equipment.set(id, { ...item, id });
  }
  return equipment;
}

function createInitialState(): EquipmentState {
  const defaultAvatarSvg =
    "data:image/svg+xml;utf8," +
    encodeURIComponent(
      `<svg xmlns="http://www.w3.org/2000/svg" width="128" height="128" viewBox="0 0 128 128"><rect width="128" height="128" rx="24" fill="#111c2d"/><circle cx="64" cy="48" r="22" fill="#dca03a"/><path d="M26 112c6-22 22-34 38-34s32 12 38 34" fill="#dca03a"/></svg>`
    );

  const students = new Map<string, StudentAccount>();
  students.set("alex.rivera@jdjs.edu", {
    fullName: "Alex Rivera",
    firstName: "Alex",
    lastName: "Rivera",
    middleInitial: "M.",
    extension: "None",
    sex: "Male",
    contactNumber: "09171234567",
    memberRole: "Student",
    memberId: "2026-1234",
    profileCompleted: true,
    avatarUrl: defaultAvatarSvg,
    email: "alex.rivera@jdjs.edu",
    password: "password123",
    createdAt: "2026-08-15T08:00:00.000Z",
  });

  const admins = new Map<string, AdminAccount>();
  admins.set("admin@jdjs.edu", {
    id: "adm-1",
    fullName: "Elena Santos",
    email: "admin@jdjs.edu",
    password: "admin123",
    department: "Equipment Control Office",
    adminId: "ADM-0001",
    contactNumber: "09170001122",
    roleTitle: "Chief Equipment Administrator",
    createdAt: "2026-08-01T08:00:00.000Z",
  });

  const requests = new Map<string, EquipmentRequestItem>();
  for (const r of SEED_REQUESTS) {
    requests.set(r.id, { ...r });
  }

  return {
    schemaVersion: CURRENT_SCHEMA_VERSION,
    students,
    admins,
    pendingSignups: new Map<string, PendingSignupRecord>(),
    passwordResets: new Map<string, PasswordResetRecord>(),
    equipment: createSeedEquipmentMap(),
    requests,
    accountRequests: new Map<string, AccountActionRequest>(),
    auditLogs: [
      {
        id: "audit-seed-1",
        timestamp: "2026-10-08T08:30:00.000Z",
        actorName: "Elena Santos",
        actorEmail: "admin@jdjs.edu",
        actorRole: "Admin",
        category: "Borrow",
        action: "Request Approved",
        target: "EQ-1001 · Microscope",
        details: "Approved borrow request for Juan Dela Cruz (2026-10-08 → 2026-10-12).",
      },
      {
        id: "audit-seed-2",
        timestamp: "2026-10-09T09:15:00.000Z",
        actorName: "Maria Clara Reyes",
        actorEmail: "faculty@jdjs.edu",
        actorRole: "Member",
        category: "Borrow",
        action: "Reserve Request Submitted",
        target: "EQ-1002 · DSLR Camera Kit",
        details: "Submitted reservation request for Media Studio.",
      },
      {
        id: "audit-seed-3",
        timestamp: "2026-10-09T10:00:00.000Z",
        actorName: "System",
        actorEmail: "system@jdjs.edu",
        actorRole: "System",
        category: "Inventory",
        action: "Inventory Seeded",
        target: "Equipment & Campus Facilities",
        details: "Initialized JDJS University equipment and venue catalog.",
      },
    ],
    nextRequestNumber: 1003,
  };
}

export function getLibraryState(): EquipmentState {
  const existing = globalEquipment.__jdjsEquipmentState;
  if (!existing) {
    globalEquipment.__jdjsEquipmentState = createInitialState();
    return globalEquipment.__jdjsEquipmentState;
  }

  // Always ensure newly added maps exist even across HMR reloads
  if (!existing.accountRequests) {
    existing.accountRequests = new Map<string, AccountActionRequest>();
  }
  if (!Array.isArray(existing.auditLogs)) {
    existing.auditLogs = [];
  }
  if (!existing.admins) {
    existing.admins = new Map<string, AdminAccount>();
    existing.admins.set("admin@jdjs.edu", {
      id: "adm-1",
      fullName: "Elena Santos",
      email: "admin@jdjs.edu",
      password: "admin123",
      department: "Equipment Control Office",
      adminId: "ADM-0001",
      contactNumber: "09170001122",
      roleTitle: "Chief Equipment Administrator",
      createdAt: "2026-08-01T08:00:00.000Z",
    });
  }
  if (!existing.pendingSignups) {
    existing.pendingSignups = new Map<string, PendingSignupRecord>();
  }
  if (!existing.passwordResets) {
    existing.passwordResets = new Map<string, PasswordResetRecord>();
  }

  // Upgrade cached dev state automatically when seed categories/items change
  if (existing.schemaVersion !== CURRENT_SCHEMA_VERSION) {
    existing.equipment = createSeedEquipmentMap();
    for (const student of existing.students.values()) {
      if (typeof student.profileCompleted !== "boolean") {
        student.profileCompleted = Boolean(
          student.avatarUrl && student.memberRole && student.memberId
        );
      }
    }
    existing.schemaVersion = CURRENT_SCHEMA_VERSION;
  }

  return existing;
}

export const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function normalizeEmail(value: string): string {
  return value.trim().toLowerCase();
}

export function formatDisplayName(
  firstName: string,
  middleNameOrInitial: string,
  lastName: string,
  extension?: string
): string {
  const cleanFirst = firstName.trim();
  const cleanMiddle = middleNameOrInitial.trim();
  const cleanLast = lastName.trim();
  const cleanExt = extension?.trim() ?? "";

  const middleInitialPart = cleanMiddle
    ? `${cleanMiddle[0].toUpperCase()}.`
    : "";
  const extPart = cleanExt && cleanExt !== "None" ? cleanExt : "";

  return [cleanFirst, middleInitialPart, cleanLast, extPart]
    .filter(Boolean)
    .join(" ");
}

export function serializeStudent(account: StudentAccount) {
  return {
    fullName: account.fullName,
    firstName: account.firstName,
    lastName: account.lastName,
    middleName: account.middleName ?? account.middleInitial,
    middleInitial: account.middleInitial,
    extension: account.extension,
    sex: account.sex,
    birthdate: account.birthdate,
    contactNumber: account.contactNumber,
    memberRole: account.memberRole,
    memberId: account.memberId,
    course: account.course,
    profileCompleted: account.profileCompleted,
    email: account.email,
    avatarUrl: account.avatarUrl,
    idCardUrl: account.idCardUrl,
    idVerified: Boolean(
      account.idVerified ??
        (account.idCardUrl && account.memberRole && account.memberId)
    ),
  };
}

export function serializeAdmin(admin: AdminAccount) {
  return {
    id: admin.id,
    fullName: admin.fullName,
    email: admin.email,
    department: admin.department,
    adminId: admin.adminId,
    contactNumber: admin.contactNumber,
    roleTitle: admin.roleTitle,
    createdAt: admin.createdAt,
  };
}

export function recordAuditLog(
  entry: Omit<AuditLogEntry, "id" | "timestamp">
): AuditLogEntry {
  const state = getLibraryState();
  const fullEntry: AuditLogEntry = {
    id: `audit-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    timestamp: new Date().toISOString(),
    ...entry,
  };
  state.auditLogs.unshift(fullEntry);
  if (state.auditLogs.length > 500) {
    state.auditLogs.length = 500;
  }
  return fullEntry;
}

export function getAdminOverviewPayload() {
  const { equipment, requests, students, accountRequests, auditLogs } =
    getLibraryState();

  const sortedEquipment = Array.from(equipment.values()).sort(
    (a, b) => a.numericId - b.numericId
  );

  const sortedRequests = Array.from(requests.values()).sort((a, b) =>
    b.createdAt.localeCompare(a.createdAt)
  );

  const members = Array.from(students.values())
    .map((s) => ({
      ...serializeStudent(s),
      deactivated: Boolean(s.deactivated),
      deactivationReasons: s.deactivationReasons ?? [],
      deactivationNote: s.deactivationNote ?? "",
      createdAt: s.createdAt,
    }))
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));

  const sortedAccountRequests = Array.from(accountRequests.values()).sort(
    (a, b) => b.createdAt.localeCompare(a.createdAt)
  );

  return {
    equipment: sortedEquipment,
    requests: sortedRequests,
    members,
    accountRequests: sortedAccountRequests,
    auditLogs: [...auditLogs],
  };
}
