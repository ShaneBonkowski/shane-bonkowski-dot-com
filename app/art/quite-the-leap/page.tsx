import WrittenContentLoader from "@/src/components/WrittenContentLoader";
import { createContentMetadata } from "@/src/utils/content-metadata";
import { WrittenContentMetadataProps } from "@/src/types/data-props";
import WrittenContentParagraphElement from "@/src/components/WrittenContentParagraphElement";
import WrittenContentParagraphGroup from "@/src/components/WrittenContentParagraphGroup";

const imageMetadata: WrittenContentMetadataProps = {
  title: "Quite the Leap",
  subtitle: "Shane Bonkowski",
  description: "An artwork by Shane Bonkowski.",
  date: "June 14, 2026",
  coverImageUrl: "/webps/art/quite-the-leap-cover-art.webp",
  contentImageUrl: "/webps/art/quite-the-leap.webp",
  contentImageAlt:
    "A white sailboat enters from the left as the sun sets over bright blue water. A ribbon of light zigzags from the horizon toward the viewer.",
  contentImageWidth: 1080,
  contentImageHeight: 1350,
  artContent: true,
};

export const metadata = createContentMetadata(
  imageMetadata,
  "/art/quite-the-leap/",
);

export default function Page() {
  return (
    <WrittenContentLoader {...imageMetadata}>
      <WrittenContentParagraphGroup>
        <WrittenContentParagraphElement
          fontStyle={"italic"}
          textAlign={"center"}
        >
          This was supposed to be a diving board.
        </WrittenContentParagraphElement>
      </WrittenContentParagraphGroup>
    </WrittenContentLoader>
  );
}
