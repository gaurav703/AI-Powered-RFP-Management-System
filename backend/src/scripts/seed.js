import prisma from '../config/database.js';

/**
 * Seed database with sample vendors for demo purposes
 */
async function seed() {
    console.log('🌱 Seeding database...');

    try {
        // Create sample vendors
        const vendors = await prisma.vendor.createMany({
            data: [
                {
                    name: 'TechSupply Pro',
                    email: 'sales@techsupplypro.com',
                    phone: '+1-555-0101',
                    contactPerson: 'John Smith',
                    specialties: ['Laptops', 'Computers', 'IT Equipment'],
                },
                {
                    name: 'Office Gear Solutions',
                    email: 'quotes@officegear.com',
                    phone: '+1-555-0102',
                    contactPerson: 'Sarah Johnson',
                    specialties: ['Office Furniture', 'Monitors', 'Accessories'],
                },
                {
                    name: 'Enterprise Hardware Inc',
                    email: 'rfp@enterprisehw.com',
                    phone: '+1-555-0103',
                    contactPerson: 'Michael Chen',
                    specialties: ['Enterprise Solutions', 'Bulk Orders', 'IT Infrastructure'],
                },
                {
                    name: 'Global Tech Distributors',
                    email: 'procurement@globaltech.com',
                    phone: '+1-555-0104',
                    contactPerson: 'Emily Rodriguez',
                    specialties: ['Electronics', 'Computers', 'Networking'],
                },
            ],
            skipDuplicates: true,
        });

        console.log(`✅ Created ${vendors.count} vendors`);
        console.log('🎉 Database seeded successfully!');
    } catch (error) {
        console.error('❌ Error seeding database:', error);
        throw error;
    } finally {
        await prisma.$disconnect();
    }
}

seed();
