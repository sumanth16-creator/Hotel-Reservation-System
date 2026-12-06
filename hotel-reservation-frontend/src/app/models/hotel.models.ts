export interface RoomType {
  roomTypeId?: number;
  typeName: string;
  description: string;
  baseRate: number;
  maxOccupancy: number;
}

export interface Room {
  roomId?: number;
  roomNumber: string;
  floor: number;
  roomTypeId?: number;
  roomType?: RoomType;
  roomStatus: 'AVAILABLE' | 'OCCUPIED' | 'CLEANING' | 'OUT_OF_SERVICE' | string;
  active: boolean;
}

export interface Guest {
  guestId?: number;
  guestCode?: string;
  fullName: string;
  phone: string;
  email: string;
  address: string;
  identityType: string;
  identityReference: string;
}

export interface Reservation {
  reservationId?: number;
  reservationNumber?: string;
  guestId?: number;
  roomId?: number;
  guest?: Guest;
  room?: Room;
  checkInDate: string;
  checkOutDate: string;
  guestCount: number;
  bookingStatus?: 'CONFIRMED' | 'CHECKED_IN' | 'CHECKED_OUT' | 'CANCELLED' | string;
  totalAmount?: number;
}

export interface HousekeepingTask {
  taskId?: number;
  roomId?: number;
  reservationId?: number | null;
  room?: Room;
  reservation?: Reservation | null;
  taskDate: string;
  taskType: string;
  assignedTo: string;
  taskStatus: 'PENDING' | 'IN_PROGRESS' | 'COMPLETED' | string;
  remarks: string;
}

export interface DashboardSummary {
  totalRooms: number;
  availableRooms: number;
  occupiedRooms: number;
  cleaningRooms: number;
  outOfServiceRooms: number;
  confirmedReservations: number;
  checkedInReservations: number;
  todaysCheckIns: number;
  todaysCheckOuts: number;
  pendingHousekeepingTasks: number;
}

export function extractErrorMessage(err: any): string {
  if (err?.error?.fieldErrors) {
    return Object.entries(err.error.fieldErrors)
      .map(([field, msg]) => `${field}: ${msg}`)
      .join(' | ');
  }
  if (err?.error?.message) {
    return err.error.message;
  }
  return 'An unexpected server error occurred. Please ensure the Spring Boot backend is running on port 8080.';
}
