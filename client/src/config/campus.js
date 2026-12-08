/**
 * RentIt is only for DAU (DA-IICT) students, and every rental is picked up
 * on campus. The server enforces the same list (CAMPUS_SPOTS in
 * server/src/models/Product.js): keep the two in sync.
 */
export const CAMPUS_NAME = 'DA-IICT';
export const CAMPUS_CITY = 'DA-IICT, Gandhinagar';
// What the map looks up to pin the campus.
export const CAMPUS_MAP_QUERY = 'DA-IICT, Gandhinagar, India';

export const CAMPUS_SPOTS = [
  'Boys Hostel',
  'Girls Hostel',
  'Lecture Theatre (LT)',
  'CEP Building',
  'Resource Centre (Library)',
  'Lab Complex',
  'Faculty Block',
  'Cafeteria',
  'Student Activity Centre (SAC)',
  'Sports Complex',
  'Main Gate',
];
