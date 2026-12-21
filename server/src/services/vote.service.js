import mongoose from 'mongoose';
import User from '../models/User.js';
import Vote from '../models/Vote.js';
import Post from '../models/Post.js';
import Comment from '../models/Comment.js';
import { checkCommunityAccess } from './community.service.js';
import { ApiError } from '../utils/ApiError.js';

async function getTarget(userId, targetId, targetType, session) {
  if (!mongoose.isObjectIdOrHexString(targetId)) {
    throw new ApiError(400, 'Invalid target id'); // shakl el target valid ll mongoose 
  }

  if (targetType !== 'Post' && targetType !== 'Comment') {
    throw new ApiError(400, 'Invalid target type');// lw msh post aw comment error
  }

  const Model = targetType === 'Post' ? Post : Comment; // nekhtar el model 

  const target = await Model.findOne({ // bendawar 3al post aw l comment fel data base , lazem yb2a msh deleted aw removed 
    _id: targetId,
    isDeleted: false,
    isRemoved: false,
  }).session(session); // l query dy part mn el transaction 

  if (!target) {
    throw new ApiError(404, 'Target not found');
  }// lw msh el target msh mwgood error 

  let post = target;

  if (targetType === 'Comment') { // hata lw bn3mel vote 3ala comment mehtagyen ngyeb el post 3shan el community id fel post msh el comment
    post = await Post.findOne({
      _id: target.post,
      isDeleted: false,
      isRemoved: false,
    }).session(session);

    if (!post) { // lw ml2nehosh error
      throw new ApiError(404, 'Post not found');
    }
  }

  await checkCommunityAccess(userId, post.community, session); // func tet2aked en el user 3ando access lel Community dy yvite aw error

  return target;
}

export async function vote(userId, targetId, targetType, value) { 
  return mongoose.connection.transaction(async (session) => {// transaction 3shan ehna matlob mnna nzwad el vote, nsgel el score, w nzawwed counter law post 
    const target = await getTarget(                          // f lw ay haga mn el 3 bazo el 3 myt3mlosh 
      userId,         //bnsdkhdem get target() 
      targetId,
      targetType,
      session
    );

    const existingVote = await Vote.findOne({ // lw el user 3amel vote abl kda 3ala nafs el comment , post 
      user: userId,
      target: targetId,
      targetType,
    }).session(session);

    const oldValue = existingVote ? existingVote.value : 0; // lw 3amel vote hat el value bta3to lw la hot 0 

    if (oldValue === value) { // lw nafs el value mt3mlsh haga
      return {
        score: target.score,
        userVote: value,
      };
    }

    if (existingVote) {
      if (value === 0) {
        await existingVote.deleteOne({ session }); // lw b 0 emsah l vote 
      } else {
        existingVote.value = value;
        await existingVote.save({ session }); // lw kan 3amel vote abl kda ghayero 
      }
    } else if (value !== 0) {
      const newVote = new Vote({ // lw awel mara n3mel vote gdeda
        user: userId,
        target: targetId,
        targetType,
        value,
      });

      await newVote.save({ session });
    }

    const changes = { //nhseb l score
      score: value - oldValue,
    };

    if (targetType === 'Post') {  // bthawel boolen l number  w bn3del el upvotes w el downvotes
      changes.upvotes =
        Number(value === 1) - Number(oldValue === 1); 

      changes.downvotes =
        Number(value === -1) - Number(oldValue === -1);
    }

    const Model = targetType === 'Post' ? Post : Comment;

    const updatedTarget = await Model.findOneAndUpdate( //upadate el data base
      {
        _id: targetId,
        isDeleted: false,
        isRemoved: false,
      },
      { $inc: changes }, // inc dy btzwad el var el gmbeha 
      { new: true, session } // nrga3 el obj ba3d el update 
    );

    if (!updatedTarget) { // law ml2ash el target error
      throw new ApiError(404, 'Target not found');
    }

    // Nzwed karma saheb el post aw el comment b nafs far2 el score.
    const authorUpdate = await User.updateOne(
      { _id: target.author },
      { $inc: { karma: changes.score } },
      { session }
    );

    if (authorUpdate.matchedCount === 0) {
      throw new ApiError(404, 'Author not found');
    }

    return { // nrag3 el score w el uservote 
      score: updatedTarget.score,
      userVote: value,
    };
  });
}

export async function getVote(userId, targetId, targetType) { // get ur votes 
  return mongoose.connection.transaction(async (session) => {
    const target = await getTarget( // ngyeb el post b gettarget() 
      userId,
      targetId,
      targetType,
      session
    );

    const existingVote = await Vote.findOne({ // bngyeb el vote el user 
      user: userId,
      target: targetId,
      targetType,
    }).session(session);

    return { // bnrag3o 
      score: target.score,
      userVote: existingVote ? existingVote.value : 0,
    };
  }, {
    readConcern: { level: 'snapshot' }, // snapshot btkhleak k2nk khad ss mn el database f t2ra el score w el uservote mn nafs l ss 
  });
}