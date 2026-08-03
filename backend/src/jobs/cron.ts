import cron from 'node-cron';
import { prisma } from '../lib/prisma';
import { RequestStatus } from '@prisma/client';

export function startCronJobs() {
  console.log('Initializing background automation jobs...');

  // Run every hour to check for overdue items
  cron.schedule('0 * * * *', async () => {
    try {
      console.log('Running OVERDUE items scan...');
      const now = new Date();

      // Find all collected items where the end time has passed
      const overdueRequests = await prisma.request.findMany({
        where: {
          status: RequestStatus.COLLECTED,
          end_time: { lt: now }
        }
      });

      if (overdueRequests.length > 0) {
        console.log(`Found ${overdueRequests.length} overdue requests. Updating status...`);
        
        await prisma.request.updateMany({
          where: {
            id: { in: overdueRequests.map((r: any) => r.id) }
          },
          data: {
            status: RequestStatus.OVERDUE
          }
        });

        // Here we could trigger a notification service
        // sendEmailToUsers(overdueRequests);
      }
    } catch (error) {
      console.error('Error running overdue scan job:', error);
    }
  });
}
