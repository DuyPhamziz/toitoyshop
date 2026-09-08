package com.example.banner.service;

import com.example.banner.dto.BannerResponse;
import com.example.banner.dto.CreateBannerRequest;
import com.example.banner.dto.UpdateBannerRequest;

import java.util.List;

public interface BannerService {
    BannerResponse createBanner(CreateBannerRequest request);

    BannerResponse updateBanner(String bannerId, UpdateBannerRequest request);

    BannerResponse getBannerById(String bannerId);

    List<BannerResponse> getAllBanners();

    List<BannerResponse> getActiveBanners();

    void deleteBanner(String bannerId);
}
