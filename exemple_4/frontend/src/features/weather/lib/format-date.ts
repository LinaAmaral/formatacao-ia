const formatDayMonth = (isoDate: string): string => {
  const [, month, day] = isoDate.split("-");
  return `${day}/${month}`;
};

export default formatDayMonth;
