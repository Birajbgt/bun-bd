import { Injectable } from '@nestjs/common';
import axios from 'axios';

import { SabreUtils } from '@/common/utils/sabre.util';
import { BfmSearchInput } from '@/bargainFinderMax/input/bfm-search.input';
import { getEnv } from '@/common/utils/getenv.util';
import { RequestDto } from '@/bargainFinderMax/dtos/bfm-request.dto';

@Injectable()
export class BmfService {
    constructor(private readonly tokenService: SabreUtils) {}

    async searchFlights(input: BfmSearchInput): Promise<any> {
        const token = await this.tokenService.getRestToken();
        console.log(token);
        if (!token) throw new Error('Sabre token missing');
        console.log(input);
        const dto = new RequestDto(input);
        const requestBody = dto.requestBody;

        const response = await axios.post(
            `${getEnv('SABRE_REST_API_URL')}/v5/offers/shop`,
            requestBody,
            {
                headers: {
                    'Content-Type': 'application/json',
                    Authorization: `Bearer ${token.access_token}`,
                },
            }
        );

        return response.data;
    }
}
