import { Injectable } from '@nestjs/common';
import { SabrePnrResponseDto } from '@/pnr/dtos/sabre-pnr-response.dto';

@Injectable()
export class NormalizePnrResponse {
    normalizePnrResponse(sabreResponse: SabrePnrResponseDto) {
        const status = sabreResponse?.CreatePassengerNameRecordRS?.ApplicationResults?.status;
        if (status !== 'Complete') {
            return {
                status: 'Failed',
                message: sabreResponse.CreatePassengerNameRecordRS.ApplicationResults.Warning,
            };
        } else {
            return sabreResponse.CreatePassengerNameRecordRS;
        }
    }
}
