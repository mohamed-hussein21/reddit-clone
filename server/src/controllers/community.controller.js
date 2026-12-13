import * as communityService from '../services/community.service.js';
import {
  createCommunitySchema,
  reviewJoinRequestSchema,
} from '../validators/community.validator.js';

export const createCommunity = async (req, res, next) => {
  try {
    const result = createCommunitySchema.safeParse(req.body);

    if (!result.success) {
      return res.status(400).json({
        message: 'Invalid community data',
        errors: result.error.issues,
      });
    }

    const iconFile = req.files?.icon?.[0];
    const bannerFile = req.files?.banner?.[0];

    const community = await communityService.createCommunity(
      result.data,
      req.user._id,
      iconFile,
      bannerFile
    );

    const communityData = community.toObject();

    delete communityData.iconPublicId;
    delete communityData.bannerPublicId;

    return res.status(201).json(communityData);
  } catch (error) {
    next(error);
  }
};

export const getCommunityByName = async (req, res, next) => {
  try {
    const community = await communityService.getCommunityByName(
      req.params.name
    );

    const membershipStatus =
      await communityService.getCommunityMembershipStatus(
        req.user?._id,
        community._id
      );

    if (community.type === 'private' && !membershipStatus.isMember) {
      return res.status(200).json({
        _id: community._id,
        name: community.name,
        icon: community.icon,
        type: community.type,
        hasAccess: false,
        ...membershipStatus,
      });
    }

    return res.status(200).json({
      ...community.toObject(),
      hasAccess: true,
      ...membershipStatus,
    });
  } catch (error) {
    next(error);
  }
};

export const joinCommunity = async (req, res, next) => {
  try {
    const result = await communityService.joinCommunity(
      req.params.name,
      req.user._id
    );

    if (result.status === 'pending') {
      return res.status(202).json({
        message: 'Join request submitted successfully',
        status: 'pending',
        joinRequest: result.joinRequest,
      });
    }

    return res.status(200).json({
      message: 'Community joined successfully',
      status: 'joined',
      community: result.community,
    });
  } catch (error) {
    next(error);
  }
};

export const leaveCommunity = async (req, res, next) => {
  try {
    const community = await communityService.leaveCommunity(
      req.params.name,
      req.user._id
    );

    return res.status(200).json({
      message: 'Community left successfully',
      community,
    });
  } catch (error) {
    next(error);
  }
};

export const getPendingJoinRequests = async (req, res, next) => {
  try {
    const requests = await communityService.getPendingJoinRequests(
      req.community._id
    );

    return res.status(200).json(requests);
  } catch (error) {
    next(error);
  }
};

export const reviewJoinRequest = async (req, res, next) => {
  try {
    const result = reviewJoinRequestSchema.safeParse(req.body);

    if (!result.success) {
      return res.status(400).json({
        message: 'Invalid join request status',
        errors: result.error.issues,
      });
    }

    const updatedRequest = await communityService.reviewJoinRequest(
      req.community._id,
      req.params.requestId,
      req.user._id,
      result.data.status
    );

    return res.status(200).json({
      message: `Join request ${updatedRequest.status} successfully`,
      joinRequest: updatedRequest,
    });
  } catch (error) {
    next(error);
  }
};