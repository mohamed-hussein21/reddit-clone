import { useState, useEffect } from 'react';
import { getVote, sendVote } from '../api/votes.api.js';
import { useAuth } from './useAuth.js';

export function useVote(targetId, targetType) { // ngyeb el post id w comment wala post 
    const { user } = useAuth();

    const [data, setData] = useState(null); //nhafez 3al response el gy mn el backend 
    const [loading, setLoading] = useState(false);//hal fy req shghala dlw wala la
    const [error, setError] = useState(null);// nehafez 3al error el gy mn el backend 

    useEffect(() => {
        let active = true;
        setData(null);
        setError(null);

        if (user && targetId) { // lw user id w fy target id hat el vote
            getVote(targetId, targetType)
                .then(result => { 
                    if (active) setData(result);
                })
                .catch(err => {
                    if (active) setError(err);
                });
        }

        return () => { active = false; }; // cleanup func lma tghyer el component abl m effect yshtghal tany 
    }, [targetId, targetType, user?._id]);//React yeshaghal el Effect lama el component yezhar aw ay value men el talata dol tet8ayar

    async function onVote(value) { // lma el user ydoos up,down vote 
        setLoading(true); // fyreq shghala 
        setError(null);

        try {
            const result = await sendVote(targetId, targetType, value); //bnb3at l vote ll bakend 
            setData(result); //nhfez el score w el vote l gdeda el rag3a mn l backend
        } catch (err) {
            setError(err);
        } finally {
            setLoading(false); //raga3 el loading l false 
        }
    }

    return { //raga3 kol el vote button mehtago 
        score: data?.score,
        userVote: data?.userVote ?? 0,
        onVote,
        disabled: !user || !data || loading,
        error
    };
}