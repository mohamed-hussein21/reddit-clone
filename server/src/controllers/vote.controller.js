import { vote, getVote } from '../services/vote.service.js';
import { voteBodySchema } from '../validators/vote.validator.js';
//ASYNC 3SHAN NSDAKHDEM AWAIT 
async function handleVote(req, res, next, targetType) {
// CHECK BEL VALIDATOR KDA EL REQ BODY FEHA KAM ACCEPTED{0,1,-1}
    const result = voteBodySchema.safeParse(req.body);
// LW FAIL RAG3 ERROR BAD REQ
    if (!result.success) {
        return res.status(400).json({ message: 'Invalid vote' });
    } //RETURN TW2AF EXEC EL FUNC ABL M YNADY EL SERVICE 
// NB3AT EL REQ LL SERVICE  
    try {
        const updatedVote = await vote(
            req.user._id,//bngyebo mn auth middleware hya btakhod el jwt token m3 el req tgyeb mno el id w mno tgyeb l user obj kolo nakohd el id ehna 
            req.params.id,//:id (var) htthat gowa req.params
            targetType,
            result.data.value // value baad el validation 
        );

        res.json(updatedVote);//n3del l score le gded 

    } catch (error) {
        next(error);// eb3at ll Error Handling
    }
}

export function voteOnPost(req, res, next) {
    return handleVote(req, res, next, 'Post');
}

export function voteOnComment(req, res, next) {
    return handleVote(req, res, next, 'Comment');
}
async function handleGetVote(req, res, next, targetType) { //bngyeb el votes 
    try {
        const result = await getVote(
            req.user._id,
            req.params.id,
            targetType
        );

        res.json(result);
    } catch (error) {
        next(error);
    }
}

export function getPostVote(req, res, next) { //for posts 
    return handleGetVote(req, res, next, 'Post');
}

export function getCommentVote(req, res, next) { // for comments
    return handleGetVote(req, res, next, 'Comment');
}