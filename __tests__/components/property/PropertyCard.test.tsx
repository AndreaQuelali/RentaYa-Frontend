import React from "react";
import { render, fireEvent, waitFor } from "@testing-library/react-native";
import PropertyCard from "@/components/property/PropertyCard";
import { api } from "@/lib/api";

// Mock api client
jest.mock("@/lib/api", () => ({
  api: {
    get: jest.fn(),
    post: jest.fn(),
  },
}));

// Mock formatPrice utility to avoid locale differences in test environment
jest.mock("@/utils/propertyHelpers", () => ({
  formatPrice: (price: number) => `$${price}`,
}));

describe("PropertyCard", () => {
  const defaultProps = {
    propertyId: "prop-123",
    title: "Hermosa Casa de Campo",
    price: 350,
    tipo: "Alquiler",
    ubicacion: "Cochabamba",
    address: "Av. Melchor 123",
    rating: 4.8,
    reviews: 12,
    favorited: false,
    onPress: jest.fn(),
    onToggleFavorite: jest.fn(),
  };

  beforeEach(() => {
    jest.clearAllMocks();
    (api.get as jest.Mock).mockResolvedValue({ data: { data: [] } });
    (api.post as jest.Mock).mockResolvedValue({ data: { success: true } });
  });

  it("renders title, price, type, and location details correctly", async () => {
    const { getByText } = await render(<PropertyCard {...defaultProps} />);

    expect(getByText("Hermosa Casa de Campo")).toBeTruthy();
    expect(getByText("$350")).toBeTruthy();
    expect(getByText("Alquiler")).toBeTruthy();
    expect(getByText("Cochabamba")).toBeTruthy();
  });

  it("calls onPress when the card itself is clicked", async () => {
    const { getByText } = await render(<PropertyCard {...defaultProps} />);
    const titleElement = getByText("Hermosa Casa de Campo");

    await fireEvent.press(titleElement);
    expect(defaultProps.onPress).toHaveBeenCalledTimes(1);
  });

  it("fetches reviews and updates rating automatically if not provided", async () => {
    const mockReviews = [
      { id: "r1", rating: 5 },
      { id: "r2", rating: 4 },
    ];
    (api.get as jest.Mock).mockResolvedValueOnce({ data: { data: mockReviews } });

    const propsWithoutRating = {
      ...defaultProps,
      rating: undefined,
      reviews: undefined,
    };

    const { getByText } = await render(<PropertyCard {...propsWithoutRating} />);

    // Since api.get is called asynchronously in useEffect, we wait for it to be rendered
    await waitFor(() => {
      expect(api.get).toHaveBeenCalledWith("/api/reviews/property/prop-123");
    });

    // Average should be (5+4)/2 = 4.5
    expect(getByText("4.5 (2)")).toBeTruthy();
  });
});
