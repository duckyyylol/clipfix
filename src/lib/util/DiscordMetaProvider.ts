export enum ComponentTypes {
  ACTION_ROW = 1,
  BUTTON = 2,
  STRING_SELECT = 3,
  TEXT_INPUT = 4,
  USER_SELECT = 5,
  ROLE_SELECT = 6,
  MENTIONABLE_SELECT = 7,
  CHANNEL_SELECT = 8,
  SECTION = 9,
  TEXT_DISPLAY = 10,
  THUMBNAIL = 11,
  MEDIA_GALLERY = 12,
  FILE = 13,
  SEPARATOR = 14,
  CONTAINER = 17,
  LABEL = 18,
  FILE_UPLOAD = 19,
  RADIO_GROUP = 21,
  CHECKBOX_GROUP = 22,
  CHECKBOX = 23,
}

export enum ButtonStyles {
  PRIMARY = 1,
  SECONDARY = 2,
  SUCCESS = 3,
  DANGER = 4,
  LINK = 5,
}

export enum SeparatorSpacing {
  SMALL = 1,
  LARGE = 2,
}

export interface Emoji {
  id?: string;
  name?: string;
  animated?: boolean;
}

export interface MediaItem {
  url: string;
}

export interface ContainerComponent extends Component<ComponentTypes.CONTAINER> {
  accent_color?: number;
  components: (
    | Component<ComponentTypes.BUTTON>
    | Component<ComponentTypes.ACTION_ROW>
    | Component<ComponentTypes.TEXT_DISPLAY>
    | Component<ComponentTypes.SECTION>
    | Component<ComponentTypes.MEDIA_GALLERY>
    | Component<ComponentTypes.SEPARATOR>
    | Component<ComponentTypes.FILE>
  )[];
}

export interface MediaGalleryComponent extends Component<ComponentTypes.MEDIA_GALLERY> {
  items: MediaGalleryItem[];
}

export interface MediaGalleryItem {
  media: MediaItem;
}

export interface ThumbnailComponent extends Component<ComponentTypes.THUMBNAIL> {
  description?: string;
  spoiler?: boolean;
  media: MediaItem;
}

export interface ButtonComponent extends Component<ComponentTypes.BUTTON> {
  style: ButtonStyles;
  label?: string;
  emoji?: Partial<Emoji>;
  custom_id?: string;
  url?: string;
  disabled?: boolean;
}

export interface SeparatorComponent extends Component<ComponentTypes.SEPARATOR> {
  divider?: boolean;
  spacing?: SeparatorSpacing;
}

export interface LinkButtonComponent extends ButtonComponent {
  url: string;
  label: string;
}

export interface SectionComponent extends Component<ComponentTypes.SECTION> {
  accessory: ButtonComponent | ThumbnailComponent;
  components: Component<ComponentTypes.TEXT_DISPLAY>[];
}

export interface TextDisplayComponent extends Component<ComponentTypes.TEXT_DISPLAY> {
  content: string;
}

export interface Component<T extends ComponentTypes> {
  type: T;
  id?: number;
}

export interface MetaData {
  component: ContainerComponent;
}

export default class DiscordMetaProvider {
  data: MetaData;
  url: URL;

  constructor(url: URL) {
    this.data = {
      component: { type: ComponentTypes.CONTAINER, components: [] },
    };
    this.url = url;
  }

  private getData(): MetaData {
    return this.data;
  }

  private getContainer(): ContainerComponent {
    return this.getData().component;
  }

  private textDisplay(content: string): TextDisplayComponent {
    return { type: ComponentTypes.TEXT_DISPLAY, content };
  }

  private button(
    style: ButtonStyles,
    data: Partial<ButtonComponent>,
  ): ButtonComponent {
    return { type: ComponentTypes.BUTTON, style, ...data };
  }

  private section(
    accessory: ButtonComponent | ThumbnailComponent,
    content: string,
  ): SectionComponent {
    return {
      type: ComponentTypes.SECTION,
      accessory,
      components: [this.textDisplay(content)],
    };
  }

  private thumbnail(url: URL): ThumbnailComponent {
    return { type: ComponentTypes.THUMBNAIL, media: { url: url.toString() } };
  }

  private mediaGallery(items: MediaItem[]): MediaGalleryComponent {
    return { type: ComponentTypes.MEDIA_GALLERY, items: items.map(i => ({media: i} as MediaGalleryItem)) };
  }

  private thumbnailAccessorySection(
    content: string,
    thumbnail_url: URL,
  ): SectionComponent {
    return this.section(this.thumbnail(thumbnail_url), content);
  }

  private linkButtonAccessorySection(
    content: string,
    button_label: string,
    button_url: URL,
  ): SectionComponent {
    return this.section(this.button(ButtonStyles.LINK, { label: button_label, url: button_url.toString() }), content);
  }

  private separator(spacing: SeparatorSpacing = SeparatorSpacing.LARGE, showDivider: boolean = true): SeparatorComponent {
    return { type: ComponentTypes.SEPARATOR, spacing, divider: showDivider };
  }

  addTextDisplay(content: string): DiscordMetaProvider {
    let container = this.getContainer();
    container.components = [...container.components, this.textDisplay(content)];
    this.data.component = container;

    return this;
  }

  addLinkButton(label: string, url: URL): DiscordMetaProvider {
    let container = this.getContainer();
    container.components = [
      ...container.components,
      this.button(ButtonStyles.LINK, { label, url: url.toString() }),
    ];
    this.data.component = container;

    return this;
  }

  addLinkButtonAccessorySection(
    content: string,
    button_label: string,
    button_url: URL,
  ): DiscordMetaProvider {
    let container = this.getContainer();
    container.components = [
      ...container.components,
      this.linkButtonAccessorySection(content, button_label, button_url)
    ];
    this.data.component = container;

    return this;
  }

  addThumbnailAccessorySection(
    content: string,
    thumbnail_url: URL,
  ): DiscordMetaProvider {
    let container = this.getContainer();
    container.components = [
      ...container.components,
      this.thumbnailAccessorySection(content, thumbnail_url)
    ];
    this.data.component = container;

    return this;
  }

  addSeparator(spacing: SeparatorSpacing = SeparatorSpacing.LARGE, showDivider: boolean = true): DiscordMetaProvider {
    let container = this.getContainer();
    container.components = [
      ...container.components,
      this.separator(spacing, showDivider)
    ];
    this.data.component = container;

    return this;
  }

  addMediaGallery(media: MediaItem[]): DiscordMetaProvider {
    let container = this.getContainer();
    container.components = [
      ...container.components,
      this.mediaGallery(media)
    ];
    this.data.component = container;

    return this;
  }

  addComponents(...components: Component<any>[]): DiscordMetaProvider {
    let container = this.getContainer();
    container.components = [
      ...container.components,
      ...components
    ];
    this.data.component = container;

    return this;
  }

  setAccentColor(color: number): DiscordMetaProvider {
    let container = this.getContainer();
    container.accent_color = color;
    this.data.component = container;

    return this;
  }

  build(): MetaData {
    return this.data;
  }
}
