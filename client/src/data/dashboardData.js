export const navigationItems = [
  { label: 'Dashboard' },
  { label: 'User Management' },
  { label: 'Biometric Enrollment' },
  { label: 'Verification' },
  { label: 'Verification History' },
  { label: 'Device Management' },
  { label: 'Reports' },
  { label: 'Settings' },
]

export const stats = [
  {
    label: 'Total registered users',
    value: '1,250',
    detail: '+8.2% from last month',
    icon: 'Users',
    tone: 'blue',
  },
  {
    label: 'Successful verifications',
    value: '1,084',
    detail: '96.3% success rate today',
    icon: 'BadgeCheck',
    tone: 'green',
  },
  {
    label: 'Failed verifications',
    value: '42',
    detail: '3.7% of today’s attempts',
    icon: 'ShieldAlert',
    tone: 'amber',
  },
  {
    label: 'Active biometric devices',
    value: '12',
    detail: 'All systems operational',
    icon: 'ScanFace',
    tone: 'violet',
  },
]

export const recentUsers = [
  { name: 'Olivia Rhye', email: 'olivia.rhye@northstar.edu', initials: 'OR', color: 'coral', id: 'HV-10482', date: 'Today, 10:42 AM', status: 'Verified' },
  { name: 'Phoenix Baker', email: 'phoenix.baker@northstar.edu', initials: 'PB', color: 'blue', id: 'HV-10481', date: 'Today, 09:18 AM', status: 'Verified' },
  { name: 'Lana Steiner', email: 'lana.steiner@northstar.edu', initials: 'LS', color: 'green', id: 'HV-10480', date: 'Today, 08:56 AM', status: 'Pending' },
  { name: 'Demi Wilkinson', email: 'demi.wilkinson@northstar.edu', initials: 'DW', color: 'violet', id: 'HV-10479', date: 'Yesterday, 04:32 PM', status: 'Verified' },
]

export const verificationActivities = [
  { name: 'Olivia Rhye', initials: 'OR', location: 'Main entrance · Device 04', time: '10:42 AM', result: 'Successful' },
  { name: 'Phoenix Baker', initials: 'PB', location: 'Research wing · Device 02', time: '10:31 AM', result: 'Successful' },
  { name: 'Lana Steiner', initials: 'LS', location: 'Library · Device 08', time: '10:15 AM', result: 'Failed' },
  { name: 'Demi Wilkinson', initials: 'DW', location: 'Main entrance · Device 04', time: '09:58 AM', result: 'Successful' },
]

export const devices = [
  { name: 'Main Entrance Scanner', id: 'HV-DEVICE-04', location: 'North building', status: 'Online', lastSeen: 'Just now', load: 68 },
  { name: 'Research Wing Terminal', id: 'HV-DEVICE-02', location: 'Research wing', status: 'Online', lastSeen: '1 min ago', load: 42 },
  { name: 'Library Access Point', id: 'HV-DEVICE-08', location: 'Central library', status: 'Online', lastSeen: '2 min ago', load: 23 },
]

export const verificationStats = [
  { day: 'Mon', success: 76, failed: 15 },
  { day: 'Tue', success: 88, failed: 11 },
  { day: 'Wed', success: 69, failed: 18 },
  { day: 'Thu', success: 94, failed: 9 },
  { day: 'Fri', success: 82, failed: 14 },
  { day: 'Sat', success: 57, failed: 8 },
  { day: 'Sun', success: 73, failed: 12 },
]
