import { GraphQLFormattedError } from "graphql";
// ✅ Make sure API_URL is exported

import axios from "axios";
import { API_URL } from "./config";  // <-- fixed import

export const sendReading = async (data: any) => {
    const res = await axios.post(`${API_URL}/readings`, data);
    return res.data;
};

export const getReadings = async () => {
    const res = await axios.get(`${API_URL}/readings`);
    return res.data;
};

type Error = {
    message: string;
    statusCode: string | number;
}

const customFetch = async (url: string, options: RequestInit) => {
    const accessToken = localStorage.getItem("access_token");
    const headers = options.headers as Record<string, string>;
    return await fetch(url,{
        ...options,
        headers: {
            ...headers,
            Authorization: headers?.Authorization || `Bearer ${accessToken}`,
            "Content-Type": "application/json",
            "Apollo-Require-Prefight": "true",
        }
    }
    )
}

const getGraphQLErrors = (body: Record<"errors", GraphQLFormattedError[] | undefined>):
Error | null => {
    if(!body){
        return {
            message: 'Unknown Error',
            statusCode:"INTERNAL_SERVER_ERROR"
        }
    }

    if("errors" in body) {
        const errors = body?.errors;

        const message = errors?.map((error) => error.message).join("\n") ?? "Unknown Error";
        const code = errors?.[0]?.extensions?.code ?? "INTERNAL_SERVER_ERROR";

        return {
            message: message || JSON.stringify(errors),
            statusCode: code || "500"
        }
    }
    return null;
}


export const fetchWrapper = async (url: string, options: RequestInit) => {
    const response = await customFetch(url, options);
    const responseClone = response.clone();
    const body = await responseClone.json();

    const error = getGraphQLErrors(body);

    if(error){
        throw error;
    }

    return response;
}
