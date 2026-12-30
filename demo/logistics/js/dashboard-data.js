/*
  Logistics Management System — demo data
  The dashboard first tries the Laravel API (/api/...).
  If the API is not running, this sample data is shown so
  the project can be demonstrated anywhere.
*/
const DEMO_DATA = {
  orders: [
    {
      code: "DST-1001",
      client: "Sharma Traders",
      city: "Pune",
      driver: "Ramesh Patil",
      truck: "MH-12-AB-4521",
      qty: 120,
      status: "In Transit",
    },
    {
      code: "DST-1002",
      client: "FreshMart Retail",
      city: "Mumbai",
      driver: "Suresh Yadav",
      truck: "MH-14-CD-7789",
      qty: 340,
      status: "Delivered",
    },
    {
      code: "DST-1003",
      client: "Gupta Electronics",
      city: "Nashik",
      driver: "Amit Verma",
      truck: "MH-15-EF-2210",
      qty: 75,
      status: "Pending",
    },
    {
      code: "DST-1004",
      client: "City Pharmacy",
      city: "Pune",
      driver: "Ramesh Patil",
      truck: "MH-12-AB-4521",
      qty: 48,
      status: "In Transit",
    },
    {
      code: "DST-1005",
      client: "Hotel Grand Stay",
      city: "Lonavala",
      driver: "Vijay Singh",
      truck: "MH-14-GH-9034",
      qty: 210,
      status: "Delivered",
    },
  ],
  drivers: [
    {
      name: "Ramesh Patil",
      phone: "98220 11111",
      licence: "MH1220150012345",
      trips: 148,
    },
    {
      name: "Suresh Yadav",
      phone: "98220 22222",
      licence: "MH1420160023456",
      trips: 121,
    },
    {
      name: "Amit Verma",
      phone: "98220 33333",
      licence: "MH1520170034567",
      trips: 96,
    },
    {
      name: "Vijay Singh",
      phone: "98220 44444",
      licence: "MH1420140045678",
      trips: 173,
    },
  ],
  trucks: [
    {
      register: "MH-12-AB-4521",
      model: "Tata 407",
      category: "Light Truck",
      status: "On Route",
    },
    {
      register: "MH-14-CD-7789",
      model: "Ashok Leyland Dost",
      category: "Mini Truck",
      status: "Available",
    },
    {
      register: "MH-15-EF-2210",
      model: "Mahindra Bolero Pickup",
      category: "Pickup",
      status: "Available",
    },
    {
      register: "MH-14-GH-9034",
      model: "Eicher Pro 2049",
      category: "Heavy Truck",
      status: "On Route",
    },
  ],
  clients: [
    { name: "Sharma Traders", city: "Pune", orders: 42 },
    { name: "FreshMart Retail", city: "Mumbai", orders: 67 },
    { name: "Gupta Electronics", city: "Nashik", orders: 18 },
    { name: "City Pharmacy", city: "Pune", orders: 31 },
    { name: "Hotel Grand Stay", city: "Lonavala", orders: 12 },
  ],
};
