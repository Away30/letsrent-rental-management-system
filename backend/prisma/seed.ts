import { PrismaClient, PropertyStatus } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  await prisma.property.createMany({
    data: [
      {
        name: 'Maple Court Unit 1A',
        addressLine1: '125 Maple Court',
        city: 'Brooklyn',
        state: 'NY',
        postalCode: '11201',
        status: PropertyStatus.AVAILABLE,
      },
      {
        name: 'Hudson Loft 5C',
        addressLine1: '80 Hudson Street',
        city: 'New York',
        state: 'NY',
        postalCode: '10013',
        status: PropertyStatus.AVAILABLE,
      },
      {
        name: 'Queens Garden 2B',
        addressLine1: '14 Garden Lane',
        city: 'Queens',
        state: 'NY',
        postalCode: '11101',
        status: PropertyStatus.INACTIVE,
      },
    ],
    skipDuplicates: true,
  });
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
