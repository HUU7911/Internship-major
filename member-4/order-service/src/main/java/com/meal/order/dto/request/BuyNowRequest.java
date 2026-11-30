package com.meal.order.dto.request;

import jakarta.validation.Valid;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

public record BuyNowRequest(
        @NotNull @Valid CreateOrderRequest order,
        @NotBlank String productId,
        @NotNull @Min(1) Integer quantity,
        @NotBlank String size
) {}