import { Injectable, Logger } from '@nestjs/common';
import { DataSource, DeepPartial } from 'typeorm';
import { BookTripRequest, GetBookedTripInput, TripInput, UpdateReview, UpdateTripInput } from '@/trip/trip.schema';
import { TripEntity, TripReview } from '@/trip/entity/trip.entity';
import { TripBooking } from '@/trip/entity/trip-booking.entity';
import { UserRole } from '@/common/enum/user.enum';
import { TripCategory } from '@/common/enum/trip.enum';
import { DomainEnum } from '@/common/enum/domain.enum';
import { generateSlug } from '@/common/utils/slugify.util';

@Injectable()
export class TripRepository {
    private readonly logger = new Logger(TripRepository.name);
    constructor(private readonly dataSource: DataSource) {}

    async createTrip(input: TripInput): Promise<TripEntity> {
        try {
            const tripRepo = this.dataSource.getRepository(TripEntity);
            return await tripRepo.save(
                tripRepo.create({
                    slugUrl: input.slugUrl ?? generateSlug(input.title),
                    title: input.title,
                    description: input.description,
                    category: input.category,
                    domain: input.domain,
                    price: input.price,
                    currency: input.currency,
                    freeCancellation: input.freeCancellation || false,
                    payLater: input.payLater || false,
                    dates: input.dates,
                    destinationCity: input.destinationCity,
                    destinationCountry: input.destinationCountry,
                    facilities: input.facilities || [],
                    itinerary: input.itinerary || [],
                    activity: input.activity || [],
                    include: input.include || [],
                    notInclude: input.notInclude || [],
                    safety: input.safety || [],
                    images: input.images || [],
                    meetingPoint: input.meetingPoint,
                    faq: input.faq || [],
                    publish: input.publish,
                    groupDiscounts: input.groupDiscounts || [],
                    duration: input.duration || '',
                    review: input.review ? input.review : undefined,
                    notes: input.notes,
                    featured: input.featured,
                    altitudeImages: input.altitudeImages || [],
                    routeImages: input.routeImages || [],
                })
            );
        } catch (error) {
            this.logger.error('Error creating trip', error);
            throw error;
        }
    }
    async findAll(
        isAdmin: boolean,
        publish?: boolean,
        category?: TripCategory,
        domain?: DomainEnum,
        featured?: boolean,
        limit?: number,
        offset?: number
    ): Promise<{ data: TripEntity[]; total: number }> {
        try {
            const tripRepo = this.dataSource.getRepository(TripEntity);
            const where: any = {};
            if (!isAdmin) {
                where.publish = true;
            } else if (publish !== undefined) {
                where.publish = publish;
            }
            if (category) {
                where.category = category;
            }
            if (domain) {
                where.domain = domain;
            }
            if (featured) {
                where.featured = featured;
            }

            const [data, total] = await tripRepo.findAndCount({
                where,
                skip: offset,
                take: limit,
                order: { createdAt: 'DESC' },
            });

            return { data, total };
        } catch (error) {
            this.logger.error('Error finding trips', error);
            throw error;
        }
    }

    async findOne(id: string, isAdmin: boolean): Promise<TripEntity | null> {
        try {
            const tripRepo = this.dataSource.getRepository(TripEntity);

            let trip: TripEntity | null = null;

            trip = await tripRepo.findOne({
                where: {
                    id,
                    ...(isAdmin ? {} : { publish: true }),
                },
            });

            if (!trip) {
                trip = await tripRepo.findOne({
                    where: {
                        slugUrl: id,
                        ...(isAdmin ? {} : { publish: true }),
                    },
                });
            }

            return trip;
        } catch (error) {
            this.logger.error('Error finding trip', error);
            throw error;
        }
    }
    async deleteTrip(id: string): Promise<boolean> {
        try {
            const tripRepo = this.dataSource.getRepository(TripEntity);
            const result = await tripRepo.delete(id);
            return (result.affected ?? 0) > 0;
        } catch (error) {
            this.logger.error('Error deleting trip', error);
            throw error;
        }
    }

    async updateTrip(input: UpdateTripInput): Promise<TripEntity> {
        const tripRepo = this.dataSource.getRepository(TripEntity);
        const existingTrip = await tripRepo.findOne({ where: { id: input.id } });
        if (!existingTrip) {
            throw new Error('Trip not found');
        }
        try {
            const updatedTrip = tripRepo.merge(existingTrip, {
                ...(input.slugUrl !== undefined && { slugUrl: input.slugUrl }),
                ...(input.title !== undefined && { title: input.title }),
                ...(input.description !== undefined && { description: input.description }),
                ...(input.category !== undefined && { category: input.category }),
                ...(input.domain !== undefined && { domain: input.domain }),
                ...(input.price !== undefined && { price: input.price }),
                ...(input.currency !== undefined && { currency: input.currency }),
                ...(input.dates !== undefined && { date: input.dates }),
                ...(input.freeCancellation !== undefined && { freeCancellation: input.freeCancellation }),
                ...(input.payLater !== undefined && { payLater: input.payLater }),
                ...(input.destinationCity !== undefined && { destinationCity: input.destinationCity }),
                ...(input.destinationCountry !== undefined && { destinationCountry: input.destinationCountry }),
                ...(input.facilities !== undefined && { facilities: input.facilities }),
                ...(input.itinerary !== undefined && { itinerary: input.itinerary }),
                ...(input.activity !== undefined && { activity: input.activity }),
                ...(input.include !== undefined && { include: input.include }),
                ...(input.notInclude !== undefined && { notInclude: input.notInclude }),
                ...(input.safety !== undefined && { safety: input.safety }),
                ...(input.meetingPoint !== undefined && { meetingPoint: input.meetingPoint }),
                ...(input.images !== undefined && { images: input.images }),
                ...(input.publish !== undefined && { publish: input.publish }),
                ...(input.faq !== undefined && { faq: input.faq }),
                ...(input.groupDiscounts !== undefined && { groupDiscounts: input.groupDiscounts }),
                ...(input.duration !== undefined && { duration: input.duration }),
                ...(input.review !== undefined && { review: input.review }),
                ...(input.notes !== undefined && { notes: input.notes }),
                ...(input.featured !== undefined && { featured: input.featured }),
                ...(input.altitudeImages !== undefined && { altitudeImages: input.altitudeImages }),
                ...(input.routeImages !== undefined && { routeImages: input.routeImages }),
            });

            return await tripRepo.save(updatedTrip);
        } catch (error) {
            this.logger.error('Error creating trip', error);
            throw error;
        }
    }
    async bookTrip(input: BookTripRequest, user: any): Promise<TripBooking> {
        const userRole = user.role;
        const userId = user.id;
        const tripRepo = this.dataSource.getRepository(TripEntity);
        const bookingRepo = this.dataSource.getRepository(TripBooking);
        let trip: TripEntity | null = null;

        if (input.tripId) {
            trip = await tripRepo.findOne({ where: { id: input.tripId } });
            if (!trip) {
                throw new Error(`Trip not found with id: ${input.tripId}`);
            }
        }

        try {
            const destination = trip ? `${trip.destinationCity}, ${trip.destinationCountry}` : undefined;

            const bookings: DeepPartial<TripBooking> = bookingRepo.create({
                firstName: input.firstName,
                middleName: input.middleName,
                lastName: input.lastName,
                email: input.email,
                phone: input.phone,
                date: input.date,
                numberOfPerson: input.numberOfPerson,
                bookedByRole: userRole,
                bookedBy: userId,
                title: trip?.title ?? undefined,
                destination,
                meetingPoint: trip?.meetingPoint ?? undefined,
                price: trip?.price ?? undefined,
                currency: trip?.currency ?? undefined,
                tripId: trip?.id,
            });

            return await bookingRepo.save(bookings);
        } catch (error) {
            this.logger.error('Error creating trip', error);
            throw new Error('Failed to create trip booking');
        }
    }
    async getAllBookingTrip(input: GetBookedTripInput): Promise<{ booking: TripBooking[]; total: number }> {
        const where: any = {};
        if (input.id) {
            where.id = input.id;
        }

        const repo = this.dataSource.getRepository(TripBooking);
        const [booking, total] = await repo.findAndCount({
            where,
            skip: input.offset,
            take: input.limit,
            order: { createdAt: 'DESC' },
        });
        return { booking, total };
    }
    async getAllBookingTripByUser(
        userId: string,
        userRole: UserRole,
        input: GetBookedTripInput
    ): Promise<{ booking: TripBooking[]; total: number }> {
        const where: any = {
            bookedBy: userId,
            bookedByRole: userRole,
        };

        if (input.id) {
            where.id = input.id;
        }
        const repo = this.dataSource.getRepository(TripBooking);

        const [booking, total] = await repo.findAndCount({
            where,
            skip: input.offset,
            take: input.limit,
            order: { createdAt: 'DESC' },
        });

        return { booking, total };
    }

    async updateReview(input: UpdateReview): Promise<TripEntity> {
        const tripRepo = this.dataSource.getRepository(TripEntity);

        const trip = await tripRepo.findOne({
            where: { id: input.id },
        });

        if (!trip) {
            throw new Error('Trip not found');
        }

        if (input.review) {
            trip.review = {
                totalReview: input.review.totalReview,
                guideRating: input.review.guideRating,
                averageRating: input.review.averageRating,
                transport: input.review.transport,
                valueForMoney: input.review.valueForMoney,
                safetyRating: input.review.safetyRating,

                userReview:
                    input.review.userReview?.map((ur) => ({
                        userName: ur.userName,
                        userImage: ur.userImage,
                        rating: ur.rating,
                        createdAt: ur.createdAt,
                        review: ur.review
                            ? {
                                  title: ur.review.title,
                                  description: ur.review.description,
                                  image: ur.review.image ?? [],
                              }
                            : null,
                    })) ?? [],
            };
        }

        return await tripRepo.save(trip);
    }

    async findOneReview(id: string, isAdmin: boolean): Promise<TripReview | null> {
        try {
            const tripRepo = this.dataSource.getRepository(TripEntity);
            const where: any = { id };
            if (!isAdmin) {
                where.publish = true;
            }
            const trip = await tripRepo.findOne({
                where,
                select: ['review'],
            });

            return trip?.review ?? null;
        } catch (error) {
            this.logger.error('Error finding trip', error);
            throw error;
        }
    }
}
