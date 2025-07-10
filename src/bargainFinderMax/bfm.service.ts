import { Injectable } from "@nestjs/common";
import axios from "axios";

import { SabreUtils } from "@/common/utils/sabre.util";
import { BfmSearchInput } from "@/bargainFinderMax/input/bfm-search.input";
import { getEnv } from "@/common/utils/getenv.util";

@Injectable()
export class SabreService {
  constructor(private readonly tokenService: SabreUtils) {}

  async searchFlights(input: BfmSearchInput): Promise<any> {
    const token = await this.tokenService.getRestToken();
    if (!token) throw new Error("Sabre token missing");

    const requestBody = {
      OTA_AirLowFareSearchRQ: {
        Version: "4.3.0",
        Target: "Production",
        POS: {
          Source: [
            {
              PseudoCityCode: process.env.SABRE_PCC,
              RequestorID: {
                ID: "1",
                Type: "1",
                CompanyName: { Code: "TN" },
              },
            },
          ],
        },
        OriginDestinationInformation: [
          {
            RPH: "1",
            DepartureDateTime: input.departureDate,
            OriginLocation: { LocationCode: input.origin },
            DestinationLocation: { LocationCode: input.destination },
          },
          ...(input.returnDate
            ? [
                {
                  RPH: "2",
                  DepartureDateTime: input.returnDate,
                  OriginLocation: { LocationCode: input.destination },
                  DestinationLocation: { LocationCode: input.origin },
                },
              ]
            : []),
        ],
        TravelerInfoSummary: {
          AirTravelerAvail: [
            {
              PassengerTypeQuantity: [
                { Code: "ADT", Quantity: input.passengers },
              ],
            },
          ],
          PriceRequestInformation: {
            CurrencyCode: "USD",
          },
        },
        TravelPreferences: {
          CabinPref: [
            {
              Cabin: input.cabin,
              PreferLevel: "Preferred",
            },
          ],
          TPA_Extensions: {
            TripType: { Value: input.returnDate ? "Return" : "OneWay" },
          },
        },
      },
    };

    const response = await axios.post(
      getEnv("SABRE_REST_API_URL"),
      requestBody,
      {
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
      },
    );

    return response.data;
  }
}
