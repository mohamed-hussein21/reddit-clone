import RightSidebar from '../layout/RightSidebar.jsx';

export default function CommunityAbout({ community }) {
  if (!community || community.hasAccess !== true) {
    return null;
  }

  return <RightSidebar community={community} />;
}