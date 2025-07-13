import { BfmSearchInput } from "@/bargainFinderMax/input/bfm-search.input";

export class RequestDto {
  input: BfmSearchInput;
  currency: string;
  classMapping: Record<"Economy" | "Business", string>;
  travelClass: string;
  seatRequested: number;
  requestBody: any;

  constructor(input: BfmSearchInput) {
    this.input = input;
    this.classMapping = {
      Economy: "Y",
      Business: "C",
    };
    this.currency =
      this.input.countryCode === "NP" || this.input.countryCode === "IN"
        ? "NPR"
        : "USD";
    this.travelClass = this.input.cabin || "Economy";
    this.seatRequested =
      this.input.adult + this.input.children + this.input.children || 1;
    const OriginDestinationInformation = this.input.segments.map(
      (segment, index) => ({
        RPH: (index + 1).toString(),
        DepartureDateTime: segment.departureDate,
        OriginLocation: {
          LocationCode: segment.origin,
        },
        DestinationLocation: {
          LocationCode: segment.destination,
        },
        TPA_Extensions: {
          ConnectionTime: {
            Max: 1440,
            Min: 60,
          },
        },
      }),
    );

    this.requestBody = {
      OTA_AirLowFareSearchRQ: {
        Version: "5",
        ResponseType: "OTA",
        POS: {
          Source: [
            {
              PseudoCityCode: "TZ9J",
              RequestorID: {
                Type: "1",
                ID: "1",
                CompanyName: {
                  Code: "TN",
                  content: "TN",
                },
              },
            },
          ],
        },
        AvailableFlightsOnly: true,
        OriginDestinationInformation,
        TravelPreferences: {
          CabinPref: [
            {
              Cabin: this.classMapping[this.travelClass] || "Y",
              PreferLevel: "Preferred",
            },
          ],
          TPA_Extensions: {
            KeepSameCabin: {
              Enabled: true,
            },
            DataSources: {
              NDC: "Disable",
              ATPCO: "Enable",
              LCC: "Disable",
            },
          },
          Baggage: {
            RequestType: "A",
            CarryOnInfo: true,
            Description: true,
            FreePieceRequired: true,
          },
        },
        TravelerInfoSummary: {
          SeatsRequested: [this.seatRequested],
          AirTravelerAvail: [
            {
              PassengerTypeQuantity: [
                {
                  Quantity: this.input.adult,
                  Code: "ADT",
                },
              ],
            },
          ],
          PriceRequestInformation: {
            CurrencyCode: this.currency,
            TPA_Extensions: {
              PassengerStatus: {
                Type: "N",
                CountryCode: this.input.countryCode,
              },
              BrandedFareIndicators: {
                SingleBrandedFare: false,
                MultipleBrandedFares: false,
                ReturnBrandAncillaries: false,
              },
            },
          },
        },
        TPA_Extensions: {
          IntelliSellTransaction: {
            RequestType: {
              Name: "100ITINS",
            },
          },
        },
      },
    };
  }
}
