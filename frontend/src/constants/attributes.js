export const DEFAULT_ATTRIBUTES = [
  { 
    key: 'Binding', 
    options: ['Paperback', 'Hardcover', 'Spiral Bound', 'Mass Market Paperback', 'Library Binding', 'Leather Bound'] 
  },
  { 
    key: 'Edition', 
    options: ['1st Edition', '2nd Edition', 'Revised Edition', 'Collectors Edition', 'Special Edition', 'Signed Copy'] 
  },
  { 
    key: 'Language', 
    options: ['English', 'Urdu', 'Arabic', 'Spanish', 'French', 'German', 'Chinese', 'Japanese'] 
  },
  { 
    key: 'Condition', 
    options: ['New', 'Used - Like New', 'Used - Very Good', 'Used - Good', 'Used - Acceptable'] 
  },
  { 
    key: 'Format', 
    options: ['Physical Book', 'eBook', 'Audiobook (CD)', 'Audiobook (Digital)', 'Bundle'] 
  },
  { 
    key: 'Print Type', 
    options: ['Standard Black & White', 'Premium Color', 'Standard Color', 'Large Print'] 
  },
  { 
    key: 'Size/Dimensions', 
    options: ['Pocket (4.25 x 6.87")', 'Digest (5.5 x 8.5")', 'US Trade (6 x 9")', 'Comic (6.625 x 10.25")', 'Letter (8.5 x 11")'] 
  },
  { 
    key: 'Paper Type', 
    options: ['Cream', 'White', 'Recycled', 'Glossy', 'Matte'] 
  },
  {
    key: 'Class',
    options: [
      'Playgroup', 'Nursery', 'Prep', 'Class 1', 'Class 2', 'Class 3', 'Class 4', 
      'Class 5', 'Class 6', 'Class 7', 'Class 8', 'Class 9 (Matric)', 'Class 10 (Matric)', 
      'Class 11 (FSc/FA/ICS)', 'Class 12 (FSc/FA/ICS)', 'O-Levels', 'A-Levels', 'Bachelors', 'Masters'
    ]
  },
  {
    key: 'Board',
    options: [
      'Federal Board (FBISE)', 'Lahore Board', 'Faisalabad Board', 'Multan Board', 
      'Rawalpindi Board', 'Gujranwala Board', 'Sargodha Board', 'Bahawalpur Board', 
      'DG Khan Board', 'Sahiwal Board', 'Karachi Board', 'Hyderabad Board', 
      'Sukkur Board', 'Larkana Board', 'Mirpurkhas Board', 'Peshawar Board', 
      'Abbottabad Board', 'Mardan Board', 'Bannu Board', 'Kohat Board', 
      'Swat Board', 'DI Khan Board', 'Malakand Board', 'Quetta Board', 
      'AJK Board', 'Aga Khan Board', 'Cambridge', 'Oxford', 'Technical Board'
    ]
  }
];

export const ATTRIBUTE_KEYS = DEFAULT_ATTRIBUTES.map(attr => attr.key);

export const getOptionsForAttribute = (key) => {
  const attr = DEFAULT_ATTRIBUTES.find(a => a.key === key);
  return attr ? attr.options : [];
};
