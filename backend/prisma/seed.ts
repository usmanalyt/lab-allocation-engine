import 'dotenv/config';
import { Role, AssetCategory, AssetTier } from '@prisma/client';
import bcrypt from 'bcrypt';
import { prisma } from '../src/lib/prisma';

async function main() {
  console.log('Seeding database with premium assets...');
  
  // Wipe existing data to avoid conflicts on re-seed
  await prisma.request.deleteMany();
  await prisma.asset.deleteMany();
  await prisma.user.deleteMany();
  await prisma.tenant.deleteMany();

  const passwordHash = await bcrypt.hash('password123', 10);

  // 0. Create Tenant
  const tenant = await prisma.tenant.create({
    data: {
      name: 'Global University',
      domain: 'global.edu',
    }
  });

  // 1. Create Users
  const admin = await prisma.user.create({
    data: {
      tenant_id: tenant.id,
      university_id: 'ADMIN-001',
      name: 'System Administrator',
      email: 'admin@global.edu',
      password_hash: passwordHash,
      role: Role.SUPER_ADMIN,
    },
  });

  const staff = await prisma.user.create({
    data: {
      tenant_id: tenant.id,
      university_id: 'STAFF-001',
      name: 'Dr. Jane Staff',
      email: 'jane.staff@global.edu',
      password_hash: passwordHash,
      role: Role.STAFF,
    },
  });

  const student = await prisma.user.create({
    data: {
      tenant_id: tenant.id,
      university_id: 'B032110000',
      name: 'Ahmad Student',
      email: 'ahmad@student.edu.my',
      password_hash: passwordHash,
      role: Role.STUDENT,
    },
  });

  // 2. Create Classrooms
  const classrooms = [
    {
      tenant_id: tenant.id,
      name: 'Smart Lecture Hall A1',
      description: 'Tiered seating lecture hall with dual 4K projection and surround sound.',
      category: AssetCategory.CLASSROOM,
      quantity: 1, available: 1,
      image_url: '/assets/equipment/smart-lecture-hall.jpg',
      specifications: { building: 'Main Campus', capacity: 120, air_conditioned: true, smart_board: true },
      qr_code: 'QR-ROOM-A1',
    },
    {
      tenant_id: tenant.id,
      name: 'Computing Lab 3',
      description: 'High-performance workstations equipped with dual monitors and RTX 4080 GPUs.',
      category: AssetCategory.CLASSROOM,
      tier: AssetTier.RESTRICTED,
      quantity: 1, available: 1,
      image_url: '/assets/equipment/computing-lab.jpg',
      specifications: { building: 'FKEKK', capacity: 30, workstations: 30, dual_monitors: true },
      qr_code: 'QR-ROOM-LAB3',
    },
    {
      tenant_id: tenant.id,
      name: 'Seminar Room B2',
      description: 'Flexible seating arrangement for workshops and interactive sessions.',
      category: AssetCategory.CLASSROOM,
      quantity: 1, available: 1,
      image_url: '/assets/equipment/seminar-room.jpg',
      specifications: { building: 'Business Faculty', capacity: 45, movable_chairs: true, whiteboard: true },
      qr_code: 'QR-ROOM-B2',
    }
  ];

  // 3. Create AV Equipment (Projectors, Wires)
  const equipment = [
    {
      tenant_id: tenant.id,
      name: 'Sony 4K Portable Laser Projector',
      description: 'Ultra-bright 5000 lumen laser projector for large halls.',
      category: AssetCategory.PROJECTOR,
      quantity: 3, available: 3,
      image_url: '/assets/equipment/sony-projector.jpg',
      specifications: { resolution: '4K', lumens: 5000, wireless_cast: true },
      qr_code: 'QR-PROJ-4K01',
    },
    {
      tenant_id: tenant.id,
      name: 'Epson EB-X41 Standard Projector',
      description: 'Reliable 1080p projector for small meeting rooms.',
      category: AssetCategory.PROJECTOR,
      quantity: 10, available: 10,
      image_url: '/assets/equipment/epson-projector.jpg',
      specifications: { resolution: '1080p', lumens: 3300, hdmi: true, vga: true },
      qr_code: 'QR-PROJ-STD',
    },
    {
      tenant_id: tenant.id,
      name: 'Heavy Duty Power Reel (25m)',
      description: 'Industrial-grade extension reel with 4 surge-protected sockets.',
      category: AssetCategory.EXTENSION_WIRE,
      quantity: 15, available: 15,
      image_url: '/assets/equipment/power-reel.jpg',
      specifications: { length_meters: 25, sockets: 4, surge_protection: true },
      qr_code: 'QR-WIRE-25M',
    },
    {
      tenant_id: tenant.id,
      name: 'Standard Extension Strip (5m)',
      description: '6-gang power strip for general lab use.',
      category: AssetCategory.EXTENSION_WIRE,
      quantity: 30, available: 30,
      image_url: '/assets/equipment/power-strip.jpg',
      specifications: { length_meters: 5, sockets: 6, usb_ports: 2 },
      qr_code: 'QR-WIRE-5M',
    }
  ];

  // 4. Create IoT & Robotics Equipment
  const iot = [
    {
      tenant_id: tenant.id,
      name: 'DJI Matrice 300 RTK Drone Kit',
      description: 'Commercial drone platform for mapping and research projects.',
      category: AssetCategory.IOT_EQUIPMENT,
      tier: AssetTier.HIGH_VALUE,
      quantity: 2, available: 2,
      image_url: '/assets/equipment/dji-drone.jpg',
      specifications: { max_flight_time_mins: 55, payload_capacity_kg: 2.7, rtk_gps: true },
      qr_code: 'QR-DRONE-01',
    },
    {
      tenant_id: tenant.id,
      name: 'NVIDIA Jetson Nano Developer Kit',
      description: 'AI edge computing board for deep learning applications.',
      category: AssetCategory.IOT_EQUIPMENT,
      quantity: 15, available: 15,
      image_url: '/assets/equipment/jetson-nano.jpg',
      specifications: { ram_gb: 4, gpu: '128-core Maxwell', interfaces: 'CSI, HDMI, GPIO' },
      qr_code: 'QR-JETSON-01',
    },
    {
      tenant_id: tenant.id,
      name: 'Raspberry Pi 5 Ultimate Kit',
      description: 'Latest generation Raspberry Pi with active cooler and sensors.',
      category: AssetCategory.IOT_EQUIPMENT,
      quantity: 25, available: 25,
      image_url: '/assets/equipment/raspberry-pi.jpg',
      specifications: { ram_gb: 8, cpu: 'Quad-core ARM Cortex-A76', pcie: true },
      qr_code: 'QR-RPI5-01',
    },
    {
      tenant_id: tenant.id,
      name: 'Arduino Mega Robotics Bundle',
      description: 'Comprehensive kit with servos, sensors, and chassis for robotics.',
      category: AssetCategory.IOT_EQUIPMENT,
      quantity: 20, available: 20,
      image_url: '/assets/equipment/arduino-mega.jpg',
      specifications: { microcontroller: 'ATmega2560', digital_pins: 54, analog_pins: 16 },
      qr_code: 'QR-MEGA-01',
    },
    {
      tenant_id: tenant.id,
      name: 'Meta Quest 3 VR Headset',
      description: 'Mixed reality headset for immersive environment development.',
      category: AssetCategory.IOT_EQUIPMENT,
      quantity: 5, available: 5,
      image_url: '/assets/equipment/meta-quest.jpg',
      specifications: { storage_gb: 512, resolution: '4K+ Infinite Display', mixed_reality: true },
      qr_code: 'QR-VR-QUEST3',
    }
  ];

  // 5. Create Lab Tools
  const labTools = [
    {
      tenant_id: tenant.id,
      name: 'Keysight Digital Oscilloscope',
      description: '4-channel, 100 MHz bandwidth oscilloscope with built-in function generator.',
      category: AssetCategory.LAB_TOOL,
      quantity: 8, available: 8,
      image_url: '/assets/equipment/oscilloscope.jpg',
      specifications: { bandwidth_mhz: 100, channels: 4, sample_rate_gsa: 2 },
      qr_code: 'QR-OSC-01',
    },
    {
      tenant_id: tenant.id,
      name: 'Fluke 87V Industrial Multimeter',
      description: 'True-RMS digital multimeter for precise measurements.',
      category: AssetCategory.LAB_TOOL,
      quantity: 12, available: 12,
      image_url: '/assets/equipment/multimeter.jpg',
      specifications: { type: 'Digital True-RMS', auto_ranging: true, temperature_probe: true },
      qr_code: 'QR-MULT-87V',
    },
    {
      tenant_id: tenant.id,
      name: 'Hakko FX-951 Soldering Station',
      description: 'Professional grade soldering station with thermal recovery.',
      category: AssetCategory.LAB_TOOL,
      quantity: 10, available: 10,
      image_url: '/assets/equipment/soldering-iron.jpg',
      specifications: { temp_range_c: '200-450', power_w: 75, esd_safe: true },
      qr_code: 'QR-SOLDER-01',
    }
  ];

  const allAssets = [...classrooms, ...equipment, ...iot, ...labTools];
  
  for (const asset of allAssets) {
    await prisma.asset.create({ data: asset });
  }

  console.log('Seeding complete! Multi-tenant enabled. You can login with STAFF-001 or B032110000 (password: password123)');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });