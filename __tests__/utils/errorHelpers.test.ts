import { getErrorMessage } from "@/utils/errorHelpers";
import { AxiosError, AxiosHeaders } from "axios";

describe("getErrorMessage", () => {
  it("should return fallback message if error is null or undefined", () => {
    expect(getErrorMessage(null, "Fallback")).toBe("Fallback");
    expect(getErrorMessage(undefined, "Fallback")).toBe("Fallback");
  });

  it("should return the error message if the error is a string", () => {
    expect(getErrorMessage("This is a string error", "Fallback")).toBe("This is a string error");
  });

  it("should extract message from standard Error object", () => {
    const error = new Error("Standard error message");
    expect(getErrorMessage(error, "Fallback")).toBe("Standard error message");
  });

  it("should extract message from AxiosError response data message", () => {
    const response = {
      data: { message: "Server error message" },
      status: 400,
      statusText: "Bad Request",
      headers: {},
      config: { headers: new AxiosHeaders() },
    };

    const error = new AxiosError(
      "Axios Request failed",
      "ERR_BAD_REQUEST",
      {} as any,
      {} as any,
      response as any
    );

    expect(getErrorMessage(error, "Fallback")).toBe("Server error message");
  });

  it("should extract error details from AxiosError response data error", () => {
    const response = {
      data: { error: "Alternative error detail" },
      status: 500,
      statusText: "Internal Server Error",
      headers: {},
      config: { headers: new AxiosHeaders() },
    };

    const error = new AxiosError(
      "Axios Request failed",
      "ERR_INTERNAL_SERVER_ERROR",
      {} as any,
      {} as any,
      response as any
    );

    expect(getErrorMessage(error, "Fallback")).toBe("Alternative error detail");
  });

  it("should return fallback message if AxiosError response data contains no messages", () => {
    const response = {
      data: {},
      status: 500,
      statusText: "Internal Server Error",
      headers: {},
      config: { headers: new AxiosHeaders() },
    };

    const error = new AxiosError(
      "Axios Request failed",
      "ERR_INTERNAL_SERVER_ERROR",
      {} as any,
      {} as any,
      response as any
    );

    expect(getErrorMessage(error, "Fallback")).toBe("Axios Request failed");
  });
});
