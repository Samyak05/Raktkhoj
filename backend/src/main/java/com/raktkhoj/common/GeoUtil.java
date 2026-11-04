package com.raktkhoj.common;

import org.springframework.http.HttpStatus;

public final class GeoUtil {
    private GeoUtil() {}

    public record BoundingBox(double minLat, double maxLat, double minLng, double maxLng) {}

    public static double haversineKm(double lat1, double lng1, double lat2, double lng2) {
        double r = 6371.0;
        double p1 = Math.toRadians(lat1), p2 = Math.toRadians(lat2);
        double dp = p2 - p1, dl = Math.toRadians(lng2 - lng1);
        double a = Math.pow(Math.sin(dp / 2), 2) + Math.cos(p1) * Math.cos(p2) * Math.pow(Math.sin(dl / 2), 2);
        return 2 * r * Math.asin(Math.sqrt(a));
    }

    /** Cheap SQL pre-filter so haversine only runs on nearby rows. */
    public static BoundingBox boundingBox(double lat, double lng, double radiusKm) {
        double dLat = radiusKm / 111.0;
        double dLng = radiusKm / (111.0 * Math.max(Math.cos(Math.toRadians(lat)), 0.01));
        return new BoundingBox(lat - dLat, lat + dLat, lng - dLng, lng + dLng);
    }

    public static double round1(double v) {
        return Math.round(v * 10.0) / 10.0;
    }

    public static void validateCoords(double lat, double lng) {
        if (lat < -90 || lat > 90 || lng < -180 || lng > 180) {
            throw new ApiException(HttpStatus.UNPROCESSABLE_ENTITY, "Invalid latitude/longitude");
        }
    }
}
