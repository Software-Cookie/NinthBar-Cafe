// Every business detail lives here. Replace these placeholders before launch.
export const site = {
  name: "Ninth Bar",
  description: "A specialty café pulling slow, careful coffee. See the menu, order ahead, or visit us.",
  address: ["Degraves Street", "Melbourne VIC 3000"],
  mapQuery: "Degraves Street, Melbourne VIC 3000",
  phone: "+1 000 000 0000",
  email: "hello@example.com",
  whatsapp: "10000000000", // international format, digits only
  instagram: "https://www.instagram.com/",
  instagramHandle: "@ninthbar",
  currency: "USD",
  hours: [
    { days: "Monday to Friday", time: "7:00 am to 8:00 pm" },
    { days: "Saturday", time: "8:00 am to 9:00 pm" },
    { days: "Sunday", time: "8:00 am to 6:00 pm" },
  ],
};

export const money = (n: number) =>
  new Intl.NumberFormat("en-US", { style: "currency", currency: site.currency }).format(n);
