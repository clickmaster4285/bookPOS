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
  },
  // Pen & Writing Instruments
  {
    key: 'Pen Type',
    options: [
      'Ballpoint Pen',
      'Gel Pen',
      'Rollerball Pen',
      'Fountain Pen',
      'Marker Pen',
      'Highlighter',
      'Permanent Marker',
      'Whiteboard Marker',
      'Sketch Pen',
      'Brush Pen',
      'Calligraphy Pen',
      'Broad-Edge Pen',
      'Dip Pen',
      'Technical Pen',
      'Fineliner Pen',
      'Stylus Pen',
      'Multi-Pen',
      'Erasable Pen'
    ]
  },
  {
    key: 'Tip Size',
    options: ['Extra Fine (0.3-0.5mm)', 'Fine (0.5-0.7mm)', 'Medium (0.7-1.0mm)', 'Broad (1.0-1.5mm)', 'Extra Broad (1.5mm+)']
  },
  {
    key: 'Ink Color',
    options: ['Black', 'Blue', 'Red', 'Green', 'Purple', 'Pink', 'Orange', 'Yellow', 'Turquoise', 'Teal', 'Navy', 'Burgundy', 'Gold', 'Silver', 'Multi-Color']
  },
  {
    key: 'Refill Type',
    options: ['Standard Refill', 'Converter Refill', 'Cartridge Refill', 'Non-Refillable']
  },
  // Stationery & Office Supplies
  {
    key: 'Notebook Type',
    options: ['Ruled/College Ruled', 'Wide Ruled', 'Narrow Ruled', 'Grid/Graph', 'Plain/Blank', 'Dotted', 'Isometric Grid', 'Music Staff', 'Diary/Planner']
  },
  {
    key: 'Notebook Binding',
    options: ['Spiral Bound', 'Perfect Bound', 'Sewn Binding', 'Wire-O Bound', 'Comb Bound', 'Saddle Stitched', 'Hardcover Bound']
  },
  {
    key: 'Paper Weight',
    options: ['60 GSM', '70 GSM', '80 GSM', '90 GSM', '100 GSM', '120 GSM', '150 GSM', '180 GSM', '200+ GSM']
  },
  {
    key: 'Pencil Type',
    options: ['HB Pencil', '2B Pencil', '4B Pencil', '6B Pencil', '8B Pencil', 'H Pencil', '2H Pencil', 'Mechanical Pencil', 'Colored Pencil', 'Charcoal Pencil', 'Carpenter Pencil']
  },
  {
    key: 'Pencil Lead Size',
    options: ['0.3mm', '0.5mm', '0.7mm', '0.9mm', '1.3mm', '2.0mm', '3.15mm', '5.6mm']
  },
  {
    key: 'Eraser Type',
    options: ['Pink Pearl', 'White Vinyl', 'Kneaded Eraser', 'Gum Eraser', 'Electric Eraser', 'Ink Eraser']
  },
  {
    key: 'Sharpener Type',
    options: ['Manual Handheld', 'Manual Crank', 'Electric', 'Battery Operated', 'Compact/Portable']
  },
  // Art Supplies
  {
    key: 'Paint Type',
    options: ['Watercolor', 'Acrylic', 'Oil Paint', 'Gouache', 'Tempera', 'Fabric Paint', 'Glass Paint', 'Enamel Paint']
  },
  {
    key: 'Brush Type',
    options: ['Round Brush', 'Flat Brush', 'Filbert Brush', 'Bright Brush', 'Fan Brush', 'Liner Brush', 'Rigger Brush', 'Mop Brush']
  },
  {
    key: 'Canvas Type',
    options: ['Stretched Canvas', 'Canvas Board', 'Canvas Paper', 'Canvas Roll', 'Linen Canvas', 'Cotton Canvas']
  },
  // Paper Products
  {
    key: 'Paper Size',
    options: ['A3', 'A4', 'A5', 'A6', 'B4', 'B5', 'Letter (8.5 x 11")', 'Legal (8.5 x 14")', 'Tabloid (11 x 17)"', 'Executive (7.25 x 10.5)"']
  },
  {
    key: 'Paper Finish',
    options: ['Glossy', 'Matte', 'Satin', 'Linen', 'Textured', 'Smooth', 'Eggshell']
  },
  // Organizers & Storage
  {
    key: 'Folder Type',
    options: ['File Folder', 'Pocket Folder', 'Expanding Folder', 'Accordion Folder', 'Hanging Folder', 'Ring Binder Folder']
  },
  {
    key: 'Binder Size',
    options: ['1" (25mm)', '1.5" (38mm)', '2" (51mm)', '3" (76mm)', '4" (102mm)']
  },
  {
    key: 'Storage Type',
    options: ['Desktop Organizer', 'Drawer Organizer', 'File Cabinet', 'Storage Box', 'Pen Holder', 'Bookstand']
  },
  // Adhesives & Tapes
  {
    key: 'Adhesive Type',
    options: ['Glue Stick', 'Liquid Glue', 'White Glue', 'Super Glue', 'Craft Glue', 'Hot Glue', 'Rubber Cement']
  },
  {
    key: 'Tape Type',
    options: ['Scotch Tape', 'Masking Tape', 'Packing Tape', 'Duct Tape', 'Washi Tape', 'Electrical Tape', 'Double-Sided Tape', 'Foam Tape']
  },
  // Cutting Tools
  {
    key: 'Scissor Type',
    options: ['Office Scissors', 'Craft Scissors', 'Fabric Scissors', 'Kids Scissors', 'Left-Handed Scissors', 'Decorative Edge Scissors']
  },
  {
    key: 'Blade Type',
    options: ['Utility Knife', 'Box Cutter', 'X-Acto Knife', 'Craft Knife', 'Rotary Cutter']
  },
  // Miscellaneous
  {
    key: 'Stapler Type',
    options: ['Desktop Stapler', 'Half-Strip Stapler', 'Full-Strip Stapler', 'Heavy-Duty Stapler', 'Electric Stapler', 'Mini Stapler']
  },
  {
    key: 'Calculator Type',
    options: ['Basic Calculator', 'Scientific Calculator', 'Graphing Calculator', 'Financial Calculator', 'Printing Calculator', 'Desktop Calculator']
  },
  {
    key: 'Ruler Type',
    options: ['Standard Ruler (12")', '6" Ruler', '15cm Ruler', '30cm Ruler', 'Yardstick', 'Meter Stick', 'Flexible Ruler', 'Triangular Scale Ruler']
  },
  {
    key: 'Age Group',
    options: ['Preschool (3-5 years)', 'Kids (6-12 years)', 'Teens (13-17 years)', 'Adults (18+ years)', 'All Ages']
  },
  {
    key: 'Skill Level',
    options: ['Beginner', 'Intermediate', 'Advanced', 'Professional']
  },
  {
    key: 'Pack Size',
    options: ['Single Pack', '2-Pack', '3-Pack', '5-Pack', '6-Pack', '10-Pack', '12-Pack', '24-Pack', '50-Pack', 'Bulk (100+)']
  }
];

export const ATTRIBUTE_KEYS = DEFAULT_ATTRIBUTES.map(attr => attr.key);

export const getOptionsForAttribute = (key) => {
  const attr = DEFAULT_ATTRIBUTES.find(a => a.key === key);
  return attr ? attr.options : [];
};
