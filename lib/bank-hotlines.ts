export interface BankHotline {
  name: string;
  thaiName: string;
  hotline: string;
}

// Major Thai banks — official customer service hotlines for fraud/freeze requests.
// Verify before use; numbers occasionally change.
export const BANK_HOTLINES: BankHotline[] = [
  { name: 'BBL',  thaiName: 'ธนาคารกรุงเทพ',                hotline: '1333' },
  { name: 'KBank', thaiName: 'ธนาคารกสิกรไทย',              hotline: '02-888-8888 กด 001' },
  { name: 'KTB',  thaiName: 'ธนาคารกรุงไทย',                hotline: '02-111-1111 กด 108' },
  { name: 'SCB',  thaiName: 'ธนาคารไทยพาณิชย์',             hotline: '02-777-7575' },
  { name: 'BAY',  thaiName: 'ธนาคารกรุงศรีอยุธยา',         hotline: '1572' },
  { name: 'TTB',  thaiName: 'ธนาคารทหารไทยธนชาต',          hotline: '1428' },
  { name: 'GSB',  thaiName: 'ธนาคารออมสิน',                hotline: '1115' },
  { name: 'BAAC', thaiName: 'ธนาคารเพื่อการเกษตรและสหกรณ์',   hotline: '02-555-0555' },
  { name: 'GHB',  thaiName: 'ธนาคารอาคารสงเคราะห์',         hotline: '02-645-9000' },
  { name: 'CIMB', thaiName: 'ธนาคารซีไอเอ็มบีไทย',         hotline: '02-626-7777' },
  { name: 'UOB',  thaiName: 'ธนาคารยูโอบี',                hotline: '02-285-1555' },
  { name: 'LH',   thaiName: 'ธนาคารแลนด์ แอนด์ เฮ้าส์',     hotline: '1327' }
];

export const SUPPORT_HOTLINES = {
  police_online:  { name: 'ศูนย์รับแจ้งความออนไลน์ (ตำรวจไซเบอร์)', url: 'https://thaipoliceonline.com', phone: '1441' },
  police_general: { name: 'สายด่วนตำรวจ',  phone: '191' },
  consumer:       { name: 'สำนักงานคณะกรรมการคุ้มครองผู้บริโภค (สคบ.)', phone: '1166' },
  bot:            { name: 'ธนาคารแห่งประเทศไทย', phone: '1213' }
};
