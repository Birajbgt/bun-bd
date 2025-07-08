import axios, { AxiosRequestConfig, AxiosResponse } from "axios";

interface SabreTokenResponse {
    access_token: string;
}

export const sabreApiUtils = {
    getRestToken: async (): Promise<string | null> => {
        try {
            const data = `grant_type=password&username=420418-TZ9J-AA&password=ktm33ktm`;
            const config: AxiosRequestConfig = {
                method: "post",
                maxBodyLength: Number.POSITIVE_INFINITY,
                url: `https://api.cert.platform.sabre.com/v3/auth/token`,
                headers: {
                    "Content-Type": "application/x-www-form-urlencoded",
                    Authorization: `Basic SDVXTC1TYWJyZUpWTnBsT1RBOlJmd24yYW4w`,
                },
                data: data,
            };

            const res: AxiosResponse<SabreTokenResponse> =
                await axios.request(config);

            return res.data.access_token;
        } catch (error) {
            if (axios.isAxiosError(error)) {
                console.error("Axios error:", error.response?.data || error.message);
            } else {
                console.error("Unknown error:", error);
            }
            return null;
        }
    },
};
