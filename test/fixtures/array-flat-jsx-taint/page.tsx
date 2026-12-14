import Client from "./Client";

export default function Page() {
  const value = process.env.PRIVATE_VALUE;
  const method = "flat";
  const other = { flat: () => "public" };
  const stored = [[<span>{value}</span>]];
  return <>
    <Client
      flat={[[<span>{value}</span>]].flat()}
      depth={[[[<span>{value}</span>]]].flat(2)}
      zero={[[<span>{value}</span>]].flat(0)}
      infinite={[[[<span>{value}</span>]]].flat(Infinity)}
      bracket={[[<span>{value}</span>]]["flat"]()}
      parenthesized={(([[<span>{value}</span>]])["flat"])()}
      later={[[], [<span>public</span>, <span>{value}</span>]].flat()}
      nested={[{ slot: [<span>{value}</span>] }].flat()}
      spread={[...[<span>{value}</span>]].flat()}
      nestedCall={Array.from([[<span>{value}</span>]].flat())}
      attribute={<div title={[[<span>{value}</span>]].flat()} />}
      scalar={[[value]].flat()}
      multiple={[[<span>{value}</span>, <span>{process.env.PRIVATE_OTHER}</span>]].flat()}
      clean={[[<span>public</span>]].flat()}
      empty={[].flat()}
      holes={[, []].flat()}
      callback={[[() => <span>{value}</span>]].flat()}
      functionValue={[[function () { return <span>{value}</span>; }]].flat()}
      discarded={[[ (<span>{value}</span>, <span>public</span>) ]].flat()}
      ignoredArgument={[].flat(<span>{value}</span>)}
      extraArgument={[[<span>public</span>]].flat(1, <span>{value}</span>)}
      dynamic={[[<span>{value}</span>]][method]()}
      concatenated={[[<span>{value}</span>]]["fl" + "at"]()}
      other={other.flat(<span>{value}</span>)}
      identifier={stored.flat()}
      chained={[[<span>{value}</span>]].flat().flat()}
    />
    <Client {...{ slots: [[<span>{value}</span>]].flat() }} />
    <Client>{[[<span>{value}</span>]].flat()}</Client>
  </>;
}
